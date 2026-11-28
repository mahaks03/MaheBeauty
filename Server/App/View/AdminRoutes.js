const express = require("express");
const router = express.Router();

const { getStats, getUsers } = require("../Controller/AdminController");
const { protect, adminOnly } = require("../Middleware/Auth");

router.get("/stats", protect, adminOnly, getStats);
router.get("/users", protect, adminOnly, getUsers);

module.exports = router;
