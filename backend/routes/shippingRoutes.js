const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { getShipment, updateShipment, checkPincode } = require("../controllers/shippingController");

router.get("/pincode/:pincode", checkPincode);                          // Public
router.get("/order/:orderId", protect, getShipment);                   // User
router.put("/order/:orderId", protect, isAdmin, updateShipment);       // Admin

module.exports = router;
