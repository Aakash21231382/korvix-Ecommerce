const express = require("express");
const router  = express.Router();

const protect  = require("../middleware/authMiddleware");
const isAdmin  = require("../middleware/adminMiddleware");
const categoryValidation = require("../middleware/categoryValidation");

const {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,
} = require("../controllers/categoryController");

// Public
router.get("/",    getAllCategories);
router.get("/:id", getCategoryById);

// Admin only
router.post("/",      protect, isAdmin, categoryValidation, createCategory);
router.put("/:id",    protect, isAdmin, categoryValidation, updateCategory);
router.delete("/:id", protect, isAdmin, deleteCategory);

module.exports = router;
