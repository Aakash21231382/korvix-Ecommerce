const express = require("express");
const router  = express.Router();
const multer  = require("multer");

const protect  = require("../middleware/authMiddleware");
const { isSellerOrAdmin } = require("../middleware/adminMiddleware");

const {
    uploadSingleImage,
    uploadMultipleImages,
} = require("../controllers/uploadController");

// ── Memory storage multer (buffer stays in RAM → streamifier can pipe it to Cloudinary)
const memoryUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },   // 5 MB
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        if (allowed.includes(file.mimetype)) cb(null, true);
        else cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed"));
    },
});

// Seller OR Admin can upload images (used by product forms)
router.post(
    "/single",
    protect,
    isSellerOrAdmin,
    (req, res, next) => {
        memoryUpload.single("image")(req, res, (err) => {
            if (err) return res.status(400).json({ success: false, message: err.message });
            next();
        });
    },
    uploadSingleImage
);

router.post(
    "/multiple",
    protect,
    isSellerOrAdmin,
    (req, res, next) => {
        memoryUpload.array("images", 10)(req, res, (err) => {
            if (err) return res.status(400).json({ success: false, message: err.message });
            next();
        });
    },
    uploadMultipleImages
);

module.exports = router;
