const express = require("express");
const router = express.Router();

const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  uploadImage,
} = require("../Controller/ProductController");

const { protect, adminOnly } = require("../Middleware/Auth");
const upload = require("../Middleware/Upload");

// Get All Products
router.get("/all", getProducts);

// Admin: Upload Image
router.post("/upload", protect, adminOnly, upload.single("image"), uploadImage);

// Admin: Create Product
router.post("/", protect, adminOnly, createProduct);

// Get Single Product By ID
router.get("/:id", getProductById);

// Admin: Update / Delete
router.put("/:id", protect, adminOnly, updateProduct);
router.delete("/:id", protect, adminOnly, deleteProduct);

module.exports = router;
