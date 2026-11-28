const express = require("express");
const router = express.Router();

const {
  createOrder,
  verifyPayment,
  demoPay,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  updateOrderStatus,
} = require("../Controller/OrderController");

const { protect, adminOnly } = require("../Middleware/Auth");

// User
router.post("/", protect, createOrder);
router.post("/verify", protect, verifyPayment);
router.post("/demo-pay", protect, demoPay);
router.get("/my", protect, getMyOrders);

// Admin
router.get("/", protect, adminOnly, getAllOrders);
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

// User / Admin
router.put("/:id/cancel", protect, cancelOrder);
router.get("/:id", protect, getOrderById);

module.exports = router;
