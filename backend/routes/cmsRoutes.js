const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { createPage, getPageBySlug, getAllPages, updatePage, deletePage } = require("../controllers/cmsController");

// Public
router.get("/", getAllPages);
router.get("/:slug", getPageBySlug);

// Admin only
router.post("/", protect, isAdmin, createPage);
router.put("/:id", protect, isAdmin, updatePage);
router.delete("/:id", protect, isAdmin, deletePage);

module.exports = router;
