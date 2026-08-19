const express = require("express");

const {
  generateProduct,
  searchProducts,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

// Search products
router.get("/search", searchProducts);

// Generate AI product content
router.post("/generate", generateProduct);

// Saved products
router.get("/", getProducts);

router.get("/:id", getProductById);

router.put("/:id", updateProduct);

router.delete("/:id", deleteProduct);

module.exports = router;
