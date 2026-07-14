const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { getNotifications, markAsRead, markAllAsRead, deleteNotification } = require("../controllers/notificationController");

router.get("/", protect, getNotifications);
router.patch("/read-all", protect, markAllAsRead);   // must be before /:id
router.patch("/:id/read", protect, markAsRead);
router.delete("/:id", protect, deleteNotification);

module.exports = router;
