const express = require("express");

const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {addWishlistValidation} = require("../middleware/wishlistValidation");

const {addToWishlist,getWishlist,removeFromWishlist,clearWishlist} = require("../controllers/wishlistController");

router.post( "/add",protect,addWishlistValidation,addToWishlist);

router.get("/",protect,getWishlist);

router.delete( "/remove/:productId",protect, removeFromWishlist);
router.delete( "/clear", protect,clearWishlist);
module.exports = router;