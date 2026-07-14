const express = require("express");
const router  = express.Router();

const protect  = require("../middleware/authMiddleware");
const isAdmin  = require("../middleware/adminMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");
const upload   = require("../middleware/upload");

const {
    addProductImages,
    getProductImages,
    deleteProductImage,
    setThumbnail,
    updateImageOrder,
    saveImageUrl,
} = require("../controllers/productImageController");

// Public
router.get("/:productId/images", getProductImages);

// Seller OR Admin — save already-uploaded Cloudinary URL as JSON
router.post("/:productId/images/save-url", protect, isSellerOrAdmin, saveImageUrl);

// Seller OR Admin — upload actual files (multer → Cloudinary)
router.post("/:productId/images",      protect, isSellerOrAdmin, upload.array("images", 10), addProductImages);
router.delete("/images/:imageId",       protect, isSellerOrAdmin, deleteProductImage);
router.put("/:productId/thumbnail",     protect, isSellerOrAdmin, setThumbnail);
router.put("/:productId/images/order",  protect, isSellerOrAdmin, updateImageOrder);

module.exports = router;

module.exports = router;
