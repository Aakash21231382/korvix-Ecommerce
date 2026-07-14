const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const optionalAuth = require("../middleware/optionalAuth");
const { search, getSuggestions, getSearchHistory, clearSearchHistory, getTrendingSearches } = require("../controllers/searchController");

router.get("/", optionalAuth, search);
router.get("/suggestions", getSuggestions);
router.get("/trending", getTrendingSearches);
router.get("/history", protect, getSearchHistory);
router.delete("/history", protect, clearSearchHistory);

module.exports = router;
