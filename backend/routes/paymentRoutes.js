const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { createRazorpayOrder, verifyPayment, razorpayWebhook, refundPayment, getPaymentDetails } = require("../controllers/paymentController");

router.post("/create-order", protect, createRazorpayOrder);
router.post("/verify", protect, verifyPayment);
router.post("/webhook", razorpayWebhook);  // No auth — Razorpay calls this
router.post("/refund", protect, isAdmin, refundPayment);
router.get("/:orderId", protect, getPaymentDetails);

module.exports = router;
