const db = require("../config/db");

// ─── Get Notifications ────────────────────────────────────────────────────────
const getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        let { page = 1, limit = 20, unread_only } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `SELECT * FROM notifications WHERE user_id = ?`;
        let values = [userId];

        if (unread_only === "true") {
            sql += ` AND is_read = false`;
        }

        sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [notifications] = await db.query(sql, values);

        const [[unread]] = await db.query(
            `SELECT COUNT(*) AS count FROM notifications WHERE user_id = ? AND is_read = false`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            unread_count: unread.count,
            data: notifications
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Mark as Read ─────────────────────────────────────────────────────────────
const markAsRead = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        await db.query(
            `UPDATE notifications SET is_read = true WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        return res.status(200).json({ success: true, message: "Marked as read" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Mark All as Read ─────────────────────────────────────────────────────────
const markAllAsRead = async (req, res) => {
    try {
        const userId = req.user.id;

        await db.query(
            `UPDATE notifications SET is_read = true WHERE user_id = ?`,
            [userId]
        );

        return res.status(200).json({ success: true, message: "All notifications marked as read" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Delete Notification ──────────────────────────────────────────────────────
const deleteNotification = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        await db.query(
            `DELETE FROM notifications WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        return res.status(200).json({ success: true, message: "Notification deleted" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Send Notification (Admin/Internal use) ───────────────────────────────────
const sendNotification = async (userId, title, message, type = "system", data = null) => {
    try {
        await db.query(
            `INSERT INTO notifications (user_id, title, message, type, data)
             VALUES (?, ?, ?, ?, ?)`,
            [userId, title, message, type, data ? JSON.stringify(data) : null]
        );
    } catch (error) {
        console.error("❌ sendNotification Error:", error.message);
    }
};

// ─── Notify All Admins ────────────────────────────────────────────────────────
const notifyAdmins = async (title, message, type = "system", data = null) => {
    try {
        const [admins] = await db.query(
            `SELECT id FROM users WHERE role = 'admin' AND is_active = 1`
        );
        for (const admin of admins) {
            await db.query(
                `INSERT INTO notifications (user_id, title, message, type, data)
                 VALUES (?, ?, ?, ?, ?)`,
                [admin.id, title, message, type, data ? JSON.stringify(data) : null]
            );
        }
    } catch (error) {
        console.error("❌ notifyAdmins Error:", error.message);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    sendNotification,
    notifyAdmins
};
