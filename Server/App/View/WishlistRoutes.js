const express = require("express");
const router = express.Router();

const {
  getWishlist,
  toggleWishlist,
} = require("../Controller/WishlistController");

const { protect } = require("../Middleware/Auth");

router.get("/", protect, getWishlist);
router.post("/:id", protect, toggleWishlist);

module.exports = router;
