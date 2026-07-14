const express = require("express");
const router  = express.Router();

const protect  = require("../middleware/authMiddleware");
const isAdmin  = require("../middleware/adminMiddleware");

const {
    createBrand,
    getAllBrands,
    getBrandById,
    updateBrand,
    deleteBrand,
} = require("../controllers/brandController");

// Public
router.get("/",    getAllBrands);
router.get("/:id", getBrandById);

// Admin only
router.post("/",      protect, isAdmin, createBrand);
router.put("/:id",    protect, isAdmin, updateBrand);
router.delete("/:id", protect, isAdmin, deleteBrand);

module.exports = router;
