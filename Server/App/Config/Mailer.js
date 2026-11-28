const nodemailer = require("nodemailer");

const makeTransporter = () => {
  const auth = {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  };

  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth
    });
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth
  });
};

// Order confirmation email
const sendOrderEmail = async (user, order) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return;
    }

    const transporter = makeTransporter();

    const items = order.items.map(item => `
            <tr>
                <td>${item.title}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price * item.quantity}</td>
            </tr>
        `).join("");

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: `Order Confirmed - #${order._id}`,
      html: `
                <h2>Thank you for shopping with Mahe Beauty, ${user.name}!</h2>
                <p>Your order #${order._id} has been placed.</p>

                <table border="1">
                    <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Amount</th>
                    </tr>
                    ${items}
                </table>

                <p>Items: ₹${order.itemsPrice}</p>
                <p>Shipping: ₹${order.shippingPrice}</p>
                <h3>Total: ₹${order.totalPrice}</h3>
                <p>Payment: ${order.paymentMethod} (${order.paymentStatus})</p>
                <p>Address: ${order.shippingAddress.fullName}, ${order.shippingAddress.street}, ${order.shippingAddress.city}, ${order.shippingAddress.state} - ${order.shippingAddress.pincode}</p>
            `
    });

  } catch (error) {
    console.log("Email error:", error.message);
  }
};


// Login OTP email
const sendOtpEmail = async (user, otp) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return { sent: false, reason: "Email details missing" };
    }

    const transporter = makeTransporter();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: user.email,
      subject: "Your Mahe Beauty login OTP",
      html: `
                <h2>Hello ${user.name},</h2>
                <p>Your login OTP is:</p>
                <h1>${otp}</h1>
                <p>This OTP is valid for 5 minutes.</p>
            `
    });

    return { sent: true };

  } catch (error) {
    console.log("OTP email error:", error.message);
    return { sent: false, reason: error.message };
  }
};

module.exports = { sendOrderEmail, sendOtpEmail };