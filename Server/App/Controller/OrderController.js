const crypto = require("crypto");
const Razorpay = require("razorpay");
const Order = require("../Model/Order");
const Product = require("../Model/Product");
const { sendOrderEmail } = require("../Config/Mailer");

const FREE_SHIPPING_ABOVE = 999;
const SHIPPING_CHARGE = 49;

const getRazorpay = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// Create Order (COD ya Razorpay)
const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    if (!["COD", "Razorpay"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    const requiredFields = ["fullName", "phone", "street", "city", "state", "pincode"];

    for (const field of requiredFields) {
      if (!shippingAddress || !shippingAddress[field]) {
        return res.status(400).json({
          success: false,
          message: `Shipping address: ${field} is required`,
        });
      }
    }

    // Demo mode
    const razorpayReady =
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;

    const demoPayment =
      paymentMethod === "Razorpay" &&
      !razorpayReady &&
      process.env.DEMO_PAYMENT === "true";

    if (paymentMethod === "Razorpay" && !razorpayReady && !demoPayment) {
      return res.status(400).json({
        success: false,
        message: "Online payment is not configured. Please choose Cash on Delivery.",
      });
    }

    // Product price database se lenge
    const orderItems = [];
    let itemsPrice = 0;

    for (const item of items) {
      const product = await Product.findById(item._id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "A product in your cart no longer exists",
        });
      }

      const quantity = Math.min(5, Math.max(1, Number(item.quantity) || 1));

      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.title} is out of stock`,
        });
      }

      const price = product.discountPrice > 0
        ? product.discountPrice
        : product.price;

      orderItems.push({
        product: product._id,
        title: product.title,
        image: product.images?.[0] || "",
        price,
        quantity,
      });

      itemsPrice += price * quantity;
    }

    const shippingPrice = itemsPrice >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_CHARGE;
    const totalPrice = itemsPrice + shippingPrice;

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      shippingPrice,
      totalPrice,
    });

    // Stock kam karo
    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity },
      });
    }

    // Demo payment
    if (demoPayment) {
      return res.status(201).json({
        success: true,
        demoPayment: true,
        message: "Order created, complete the demo payment",
        order,
      });
    }

    // Razorpay order
    if (paymentMethod === "Razorpay") {
      const razorpayOrder = await getRazorpay().orders.create({
        amount: Math.round(totalPrice * 100),
        currency: "INR",
        receipt: order._id.toString(),
      });

      order.razorpayOrderId = razorpayOrder.id;
      await order.save();

      return res.status(201).json({
        success: true,
        message: "Order created, complete the payment",
        order,
        razorpayOrder,
        razorpayKey: process.env.RAZORPAY_KEY_ID,
      });
    }

    // COD
    sendOrderEmail(req.user, order);

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });

  } catch (error) {
    console.error("Create Order Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Razorpay payment verify
const verifyPayment = async (req, res) => {
  try {
    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const order = await Order.findById(orderId);

    if (!order || order.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (
      razorpay_order_id !== order.razorpayOrderId ||
      expectedSignature !== razorpay_signature
    ) {
      order.paymentStatus = "Failed";
      await order.save();

      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    order.paymentStatus = "Paid";
    order.razorpayPaymentId = razorpay_payment_id;
    order.paidAt = Date.now();

    await order.save();

    sendOrderEmail(req.user, order);

    res.status(200).json({
      success: true,
      message: "Payment successful",
      order,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Demo payment
const demoPay = async (req, res) => {
  try {
    const razorpayReady =
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET;

    if (process.env.DEMO_PAYMENT !== "true" || razorpayReady) {
      return res.status(403).json({
        success: false,
        message: "Demo payment is not enabled",
      });
    }

    const order = await Order.findById(req.body.orderId);

    if (
      !order ||
      order.user.toString() !== req.user._id.toString() ||
      order.paymentMethod !== "Razorpay" ||
      order.paymentStatus !== "Pending"
    ) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.paymentStatus = "Paid";
    order.razorpayPaymentId = "demo_" + Date.now();
    order.paidAt = Date.now();

    await order.save();

    sendOrderEmail(req.user, order);

    res.status(200).json({
      success: true,
      message: "Demo payment successful",
      order,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// My Orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      total: orders.length,
      orders,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Single Order
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email"
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const isOwner = order.user._id.toString() === req.user._id.toString();

    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Not allowed",
      });
    }

    res.status(200).json({
      success: true,
      order,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Cancel My Order
const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order || order.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (!["Placed", "Processing"].includes(order.orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled",
      });
    }

    order.orderStatus = "Cancelled";
    await order.save();

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }

    res.status(200).json({
      success: true,
      message: "Order cancelled",
      order,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Admin: All Orders
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      total: orders.length,
      orders,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// Admin: Update Order Status
const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowed = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];

    if (!allowed.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Cancel hone par stock wapas
    if (orderStatus === "Cancelled" && order.orderStatus !== "Cancelled") {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, {
          $inc: { stock: item.quantity },
        });
      }
    }

    order.orderStatus = orderStatus;

    if (orderStatus === "Delivered") {
      order.deliveredAt = Date.now();

      if (order.paymentMethod === "COD") {
        order.paymentStatus = "Paid";
        order.paidAt = Date.now();
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated",
      order,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


module.exports = {
  createOrder,
  verifyPayment,
  demoPay,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
};