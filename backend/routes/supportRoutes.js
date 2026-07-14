const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const isAdmin = require("../middleware/adminMiddleware");
const { createTicket, getMyTickets, getTicketById, replyToTicket, closeTicket, getAllTickets } = require("../controllers/supportController");

// User routes
router.post("/", protect, createTicket);
router.get("/my", protect, getMyTickets);

// Admin routes — must be before /:id
router.get("/all", protect, isAdmin, getAllTickets);

// Routes with params
router.get("/:id", protect, getTicketById);
router.post("/:id/reply", protect, replyToTicket);
router.patch("/:id/close", protect, closeTicket);

module.exports = router;
