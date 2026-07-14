const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const upload = require("../middleware/upload");
const { requestReturn, getMyReturns, updateReturnStatus, getAllReturns, getSellerReturns } = require("../controllers/returnController");

// User routes
router.post("/", protect, upload.array("images", 5), requestReturn);
router.get("/my", protect, getMyReturns);

// Seller route — returns for seller's own products
router.get("/seller", protect, isSellerOrAdmin, getSellerReturns);

// Admin routes
router.get("/all", protect, isAdmin, getAllReturns);
router.patch("/:returnId/status", protect, isAdmin, updateReturnStatus);

module.exports = router;
