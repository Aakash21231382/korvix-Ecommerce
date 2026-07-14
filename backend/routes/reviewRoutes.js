const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const { addReview, getProductReviews, markHelpful, deleteReview, getMyReviews, getSellerReviews } = require("../controllers/reviewController");

router.post("/", protect, addReview);
router.get("/my", protect, getMyReviews);
router.get("/seller", protect, isSellerOrAdmin, getSellerReviews);
router.get("/product/:productId", getProductReviews);
router.patch("/:reviewId/helpful", markHelpful);
router.delete("/:reviewId", protect, deleteReview);

module.exports = router;
