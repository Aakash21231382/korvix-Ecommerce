const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const { createBanner, getActiveBanners, getAllBanners, updateBanner, deleteBanner } = require("../controllers/bannerController");

router.get("/",     getActiveBanners);                                    // Public
router.get("/all",  protect, isSellerOrAdmin, getAllBanners);             // Admin + Seller
router.post("/",    protect, isSellerOrAdmin, createBanner);              // Admin + Seller
router.put("/:id",  protect, isSellerOrAdmin, updateBanner);              // Admin + Seller
router.delete("/:id", protect, isSellerOrAdmin, deleteBanner);            // Admin + Seller

module.exports = router;
