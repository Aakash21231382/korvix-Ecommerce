const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const { getDashboardStats, getSalesReport, getAllUsers, toggleUserStatus, getLowStockProducts, getSellers, getSellerEarnings, getSellerSalesReport } = require("../controllers/adminController");

router.get("/dashboard",           protect, isAdmin,          getDashboardStats);
router.get("/reports/sales",       protect, isAdmin,          getSalesReport);
router.get("/users",               protect, isAdmin,          getAllUsers);
router.patch("/users/:userId/toggle", protect, isAdmin,       toggleUserStatus);
router.get("/products/low-stock",  protect, isAdmin,          getLowStockProducts);
router.get("/sellers",             protect, isAdmin,          getSellers);
router.get("/seller/earnings",     protect, isSellerOrAdmin,  getSellerEarnings);
router.get("/seller/reports",      protect, isSellerOrAdmin,  getSellerSalesReport);

module.exports = router;
