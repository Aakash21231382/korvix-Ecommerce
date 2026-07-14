const express = require("express");
const router  = express.Router();

const protect  = require("../middleware/authMiddleware");
const isAdmin  = require("../middleware/adminMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const { createCouponValidation, applyCouponValidation } = require("../middleware/couponValidation");

const {
    createCoupon,
    applyCoupon,
    getAllCoupons,
    updateCoupon,
    deleteCoupon,
} = require("../controllers/couponController");

// User route
router.post("/apply", protect, applyCouponValidation, applyCoupon);

// Admin + Seller
router.post("/",      protect, isSellerOrAdmin, createCouponValidation, createCoupon);
router.get("/",       protect, isSellerOrAdmin, getAllCoupons);
router.put("/:id",    protect, isSellerOrAdmin, updateCoupon);
router.delete("/:id", protect, isSellerOrAdmin, deleteCoupon);

module.exports = router;
