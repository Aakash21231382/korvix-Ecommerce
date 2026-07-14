const express = require("express");
const router  = express.Router();

const protect  = require("../middleware/authMiddleware");
const isAdmin  = require("../middleware/adminMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const { createProductValidation } = require("../middleware/productValidation");

const {
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct,
} = require("../controllers/productController");

// Public
router.get("/",    getAllProducts);
router.get("/:id", getProductById);

// Seller OR Admin — create / update / delete own products
router.post("/",      protect, isSellerOrAdmin, createProductValidation, createProduct);
router.put("/:id",    protect, isSellerOrAdmin, createProductValidation, updateProduct);
router.delete("/:id", protect, isSellerOrAdmin, deleteProduct);

module.exports = router;
