const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { addToCartValidation, updateCartValidation } = require("../middleware/cartValidation");
const { addToCart, getCart, updateCartItem, removeFromCart, clearCart } = require("../controllers/cartController");

router.post("/", protect, addToCartValidation, addToCart);
router.get("/", protect, getCart);
router.put("/:cartId", protect, updateCartValidation, updateCartItem);
router.delete("/clear", protect, clearCart);
router.delete("/:cartId", protect, removeFromCart);

module.exports = router;
