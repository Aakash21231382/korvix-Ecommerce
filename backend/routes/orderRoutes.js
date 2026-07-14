const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const { placeOrderValidation } = require("../middleware/orderValidation");
const { placeOrder, getMyOrders, getSellerOrders, getOrderById, cancelOrder, updateOrderStatus, updateSellerOrderStatus, getAllOrders } = require("../controllers/orderController");

// User routes
router.post("/", protect, placeOrderValidation, placeOrder);
router.get("/my-orders", protect, getMyOrders);

// Seller routes — orders containing seller's products
router.get("/seller-orders", protect, isSellerOrAdmin, getSellerOrders);
router.patch("/:orderId/seller-status", protect, isSellerOrAdmin, updateSellerOrderStatus);

router.get("/:orderId", protect, getOrderById);
router.patch("/:orderId/cancel", protect, cancelOrder);

// Admin routes
router.get("/", protect, isAdmin, getAllOrders);
router.patch("/:orderId/status", protect, isAdmin, updateOrderStatus);

module.exports = router;
