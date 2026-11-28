const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../Model/User");
const { sendOtpEmail } = require("../Config/Mailer");

const createToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

const issueOtp = async (user) => {
  const otp = String(crypto.randomInt(100000, 1000000));

  user.otp = await bcrypt.hash(otp, 10);
  user.otpExpires = Date.now() + 5 * 60 * 1000;
  user.otpAttempts = 0;
  await user.save();

  return sendOtpEmail(user, otp);
};

const userData = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  address: user.address
});

// Register
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email and password are required" });
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Please enter a valid email" });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    const oldUser = await User.findOne({ email: email.toLowerCase() });

    if (oldUser) {
      return res.status(400).json({ success: false, message: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword
    });

    const result = await issueOtp(user);

    if (!result.sent) {
      return res.status(500).json({
        success: false,
        message: `Account created, but OTP email failed: ${result.reason}. Fix email settings and login.`
      });
    }

    res.status(201).json({
      success: true,
      otpRequired: true,
      email: user.email,
      message: "Account created. OTP sent to your email"
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Login
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const result = await issueOtp(user);

    if (!result.sent) {
      return res.status(500).json({
        success: false,
        message: `Could not send OTP email: ${result.reason}`
      });
    }

    res.status(200).json({
      success: true,
      otpRequired: true,
      email: user.email,
      message: "OTP sent to your email"
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Verify OTP
const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }

    const user = await User.findOne({ email: email.toLowerCase() })
      .select("+otp +otpExpires +otpAttempts");

    if (!user || !user.otp) {
      return res.status(400).json({ success: false, message: "Please login again to get a new OTP" });
    }

    if (user.otpExpires < Date.now() || user.otpAttempts >= 5) {
      user.otp = undefined;
      user.otpExpires = undefined;
      user.otpAttempts = 0;
      await user.save();

      return res.status(400).json({ success: false, message: "OTP expired. Please login again" });
    }

    const isMatch = await bcrypt.compare(String(otp).trim(), user.otp);

    if (!isMatch) {
      user.otpAttempts += 1;
      await user.save();

      return res.status(400).json({ success: false, message: "Wrong OTP" });
    }

    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Login successful",
      token: createToken(user._id),
      user: userData(user)
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Get User
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: userData(req.user)
  });
};

// Update Profile
const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("+password");

    const { name, phone, address, currentPassword, newPassword } = req.body;

    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;

    if (address) {
      user.address = {
        street: address.street || "",
        city: address.city || "",
        state: address.state || "",
        pincode: address.pincode || ""
      };
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
      }

      const isMatch = await bcrypt.compare(currentPassword || "", user.password);

      if (!isMatch) {
        return res.status(400).json({ success: false, message: "Current password is wrong" });
      }

      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    res.status(200).json({
      success: true,
      message: "Profile updated",
      user: userData(user)
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  verifyOtp,
  getMe,
  updateProfile
};