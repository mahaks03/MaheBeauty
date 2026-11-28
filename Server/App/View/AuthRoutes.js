const express = require("express");
const router = express.Router();

const {
  registerUser,
  loginUser,
  verifyOtp,
  getMe,
  updateProfile,
} = require("../Controller/AuthController");

const { protect } = require("../Middleware/Auth");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/verify-otp", verifyOtp);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);

module.exports = router;
