const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { getLoyaltyPoints, redeemPoints } = require("../controllers/loyaltyController");

router.get("/", protect, getLoyaltyPoints);
router.post("/redeem", protect, redeemPoints);

module.exports = router;
