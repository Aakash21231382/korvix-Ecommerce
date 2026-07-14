const db = require("../config/db");

// ─── Create Ticket ────────────────────────────────────────────────────────────
const createTicket = async (req, res) => {
    try {
        const userId = req.user.id;
        const { subject, message, order_id, priority } = req.body;

        if (order_id) {
            const [orders] = await db.query(
                `SELECT id FROM orders WHERE id = ? AND user_id = ?`, [order_id, userId]
            );
            if (orders.length === 0) {
                return res.status(404).json({ success: false, message: "Order not found" });
            }
        }

        const [result] = await db.query(
            `INSERT INTO support_tickets (user_id, order_id, subject, message, priority)
             VALUES (?, ?, ?, ?, ?)`,
            [userId, order_id || null, subject, message, priority || "medium"]
        );

        return res.status(201).json({
            success: true,
            message: "Support ticket created",
            ticket_id: result.insertId
        });

    } catch (error) {
        console.error("❌ createTicket Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get My Tickets ───────────────────────────────────────────────────────────
const getMyTickets = async (req, res) => {
    try {
        const userId = req.user.id;

        const [tickets] = await db.query(
            `SELECT t.*, COUNT(r.id) AS reply_count
             FROM support_tickets t
             LEFT JOIN ticket_replies r ON t.id = r.ticket_id
             WHERE t.user_id = ?
             GROUP BY t.id
             ORDER BY t.created_at DESC`,
            [userId]
        );

        return res.status(200).json({ success: true, data: tickets });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get Ticket Details ───────────────────────────────────────────────────────
const getTicketById = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        const [tickets] = await db.query(
            `SELECT * FROM support_tickets WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        if (tickets.length === 0) {
            return res.status(404).json({ success: false, message: "Ticket not found" });
        }

        const [replies] = await db.query(
            `SELECT r.*, u.name FROM ticket_replies r
             INNER JOIN users u ON r.user_id = u.id
             WHERE r.ticket_id = ? ORDER BY r.created_at ASC`,
            [id]
        );

        return res.status(200).json({
            success: true,
            data: { ...tickets[0], replies }
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Reply to Ticket ──────────────────────────────────────────────────────────
const replyToTicket = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const { message, is_admin } = req.body;

        await db.query(
            `INSERT INTO ticket_replies (ticket_id, user_id, message, is_admin)
             VALUES (?, ?, ?, ?)`,
            [id, userId, message, is_admin || false]
        );

        // Update ticket status if admin replied
        if (is_admin) {
            await db.query(
                `UPDATE support_tickets SET status = 'in_progress' WHERE id = ? AND status = 'open'`,
                [id]
            );
        }

        return res.status(201).json({ success: true, message: "Reply sent" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Close Ticket ─────────────────────────────────────────────────────────────
const closeTicket = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;

        await db.query(
            `UPDATE support_tickets SET status = 'closed'
             WHERE id = ? AND user_id = ?`,
            [id, userId]
        );

        return res.status(200).json({ success: true, message: "Ticket closed" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get All Tickets (Admin) ──────────────────────────────────────────────────
const getAllTickets = async (req, res) => {
    try {
        let { page = 1, limit = 10, status, priority } = req.query;
        page = parseInt(page); limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT t.*, u.name AS user_name, u.email
            FROM support_tickets t
            INNER JOIN users u ON t.user_id = u.id
            WHERE 1=1
        `;
        let values = [];

        if (status) { sql += ` AND t.status = ?`; values.push(status); }
        if (priority) { sql += ` AND t.priority = ?`; values.push(priority); }
        sql += ` ORDER BY t.created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [tickets] = await db.query(sql, values);

        return res.status(200).json({ success: true, data: tickets });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = {
    createTicket, getMyTickets, getTicketById,
    replyToTicket, closeTicket, getAllTickets
};
