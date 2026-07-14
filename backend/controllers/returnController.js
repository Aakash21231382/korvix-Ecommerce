const db = require("../config/db");
const { notifyAdmins } = require("./notificationController");

// ─── Helper: notify a user ────────────────────────────────────────────────────
const sendNotification = async (userId, title, message, type = "order", data = null) => {
    try {
        await db.query(
            `INSERT INTO notifications (user_id, title, message, type, data) VALUES (?, ?, ?, ?, ?)`,
            [userId, title, message, type, data ? JSON.stringify(data) : null]
        );
    } catch (e) {
        console.error("❌ sendNotification Error:", e.message);
    }
};

const getRazorpay = () => {
    const Razorpay = require("razorpay");
    return new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
};

// ─── Request Return ───────────────────────────────────────────────────────────
const requestReturn = async (req, res) => {
    try {
        const userId = req.user.id;
        const { order_id, reason, description } = req.body;

        // Check order is delivered and belongs to user
        const [orders] = await db.query(
            `SELECT * FROM orders WHERE id = ? AND user_id = ? AND order_status = 'delivered'`,
            [order_id, userId]
        );

        if (orders.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Only delivered orders can be returned"
            });
        }

        // Return window — 7 days
        const deliveredAt = new Date(orders[0].updated_at);
        const daysDiff = (Date.now() - deliveredAt.getTime()) / (1000 * 60 * 60 * 24);

        if (daysDiff > 7) {
            return res.status(400).json({
                success: false,
                message: "Return window has expired (7 days)"
            });
        }

        // Already a return request?
        const [existing] = await db.query(
            `SELECT id FROM returns WHERE order_id = ? AND status NOT IN ('rejected')`,
            [order_id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Return request already exists for this order"
            });
        }

        // Collect uploaded image URLs (from multer-cloudinary middleware)
        const images = req.files && req.files.length > 0
            ? req.files.map(f => f.path || f.secure_url || f.location)
            : [];

        await db.query(
            `INSERT INTO returns (order_id, user_id, reason, description, refund_amount, images)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                order_id,
                userId,
                reason,
                description || null,
                orders[0].final_amount,
                images.length > 0 ? JSON.stringify(images) : null
            ]
        );

        // ─── Notify buyer ──────────────────────────────────────────────────
        await sendNotification(
            userId,
            '🔄 Return Requested',
            `Return request for order #${order_id} has been submitted. We'll process it within 24–48 hours.`,
            'order',
            { order_id }
        );

        // ─── Notify each seller whose product is in this order ────────────
        const [sellerItems] = await db.query(
            `SELECT DISTINCT p.seller_id
             FROM order_items oi
             INNER JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ? AND p.seller_id IS NOT NULL`,
            [order_id]
        );
        for (const row of sellerItems) {
            await sendNotification(
                row.seller_id,
                `⚠️ Return Request - Order #${order_id}`,
                `Customer submitted a return request for order #${order_id}. Reason: ${reason}`,
                'order',
                { order_id }
            );
        }

        // ─── Notify admins ────────────────────────────────────────────────
        await notifyAdmins(
            `🔄 Return Request - Order #${order_id}`,
            `Customer submitted a return request for order #${order_id}. Reason: ${reason}`,
            'order',
            { order_id }
        );

        return res.status(201).json({
            success: true,
            message: "Return request submitted successfully"
        });

    } catch (error) {
        console.error("❌ requestReturn Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get My Returns ───────────────────────────────────────────────────────────
const getMyReturns = async (req, res) => {
    try {
        const userId = req.user.id;

        const [returns] = await db.query(
            `SELECT r.*,
                    o.final_amount AS order_amount,
                    GROUP_CONCAT(DISTINCT p.id ORDER BY p.id SEPARATOR ',')        AS product_ids,
                    GROUP_CONCAT(DISTINCT p.name ORDER BY p.id SEPARATOR '||')     AS product_names,
                    GROUP_CONCAT(DISTINCT p.thumbnail ORDER BY p.id SEPARATOR '||') AS product_thumbnails
             FROM returns r
             INNER JOIN orders o        ON r.order_id = o.id
             INNER JOIN order_items oi  ON oi.order_id = o.id
             INNER JOIN products p      ON oi.product_id = p.id
             WHERE r.user_id = ?
             GROUP BY r.id
             ORDER BY r.created_at DESC`,
            [userId]
        );

        // Parse images JSON + split product info into arrays
        const data = returns.map(r => ({
            ...r,
            images: r.images
                ? (typeof r.images === 'string' ? JSON.parse(r.images) : r.images)
                : [],
            products: (r.product_ids || '').split(',').map((pid, i) => ({
                id:        parseInt(pid),
                name:      (r.product_names || '').split('||')[i] || '',
                thumbnail: (r.product_thumbnails || '').split('||')[i] || '',
            })).filter(p => p.id),
        }));

        return res.status(200).json({ success: true, data });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Update Return Status (Admin) ─────────────────────────────────────────────
const updateReturnStatus = async (req, res) => {
    try {
        const { returnId } = req.params;
        const { status, admin_note } = req.body;

        const [returns] = await db.query(
            `SELECT r.*, p.razorpay_payment_id
             FROM returns r
             LEFT JOIN payments p ON r.order_id = p.order_id
             WHERE r.id = ?`,
            [returnId]
        );

        if (returns.length === 0) {
            return res.status(404).json({ success: false, message: "Return not found" });
        }

        const ret = returns[0];

        await db.query(
            `UPDATE returns SET status = ?, admin_note = ? WHERE id = ?`,
            [status, admin_note || null, returnId]
        );

        // Auto refund when status is 'refunded'
        if (status === "refunded" && ret.razorpay_payment_id) {
            try {
                const razorpay = getRazorpay();
                const refund = await razorpay.payments.refund(ret.razorpay_payment_id, {
                    amount: Math.round(ret.refund_amount * 100)
                });

                await db.query(
                    `UPDATE returns SET refund_id = ? WHERE id = ?`,
                    [refund.id, returnId]
                );

                await db.query(
                    `UPDATE payments SET status = 'refunded', refund_id = ?, refund_amount = ?
                     WHERE order_id = ?`,
                    [refund.id, ret.refund_amount, ret.order_id]
                );

                await db.query(
                    `UPDATE orders SET payment_status = 'refunded' WHERE id = ?`,
                    [ret.order_id]
                );
            } catch (e) {
                console.error("Razorpay refund failed:", e.message);
            }
        }

        // ─── Notify buyer ─────────────────────────────────────────────────
        await sendNotification(
            ret.user_id,
            'Return Update',
            `Your return request #${returnId} status updated to: ${status}${admin_note ? '. Note: ' + admin_note : ''}.`,
            'order',
            { return_id: returnId, order_id: ret.order_id }
        );

        // ─── Notify each seller (only their items) ────────────────────────
        const [returnSellerItems] = await db.query(
            `SELECT p.seller_id, p.name, oi.quantity, oi.price
             FROM order_items oi
             INNER JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ? AND p.seller_id IS NOT NULL`,
            [ret.order_id]
        );
        const returnSellerMap = {};
        for (const row of returnSellerItems) {
            if (!returnSellerMap[row.seller_id]) returnSellerMap[row.seller_id] = [];
            returnSellerMap[row.seller_id].push(row);
        }
        const returnStatusLabel = status.charAt(0).toUpperCase() + status.slice(1);
        for (const [sellerId, sellerItems] of Object.entries(returnSellerMap)) {
            const itemNames = sellerItems.map(i => `${i.name} ×${i.quantity}`).join(', ');
            await sendNotification(
                Number(sellerId),
                `Return #${returnId} ${returnStatusLabel}`,
                `Return request #${returnId} for order #${ret.order_id} has been ${status}. Your items: ${itemNames}.${admin_note ? ' Admin note: ' + admin_note : ''}`,
                'order',
                { return_id: returnId, order_id: ret.order_id }
            );
        }

        return res.status(200).json({ success: true, message: "Return status updated" });

    } catch (error) {
        console.error("❌ updateReturnStatus Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get All Returns (Admin) ──────────────────────────────────────────────────
const getAllReturns = async (req, res) => {
    try {
        let { page = 1, limit = 10, status } = req.query;
        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT r.id, r.order_id, r.user_id, r.reason, r.description,
                   r.status, r.refund_amount, r.refund_id, r.admin_note,
                   r.images, r.created_at, r.updated_at,
                   u.name AS user_name, u.email, u.phone AS user_phone,
                   o.final_amount
            FROM returns r
            INNER JOIN users u ON r.user_id = u.id
            INNER JOIN orders o ON r.order_id = o.id
            WHERE 1=1
        `;
        let values = [];

        if (status) { sql += ` AND r.status = ?`; values.push(status); }
        sql += ` ORDER BY r.created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [returns] = await db.query(sql, values);

        // Parse images JSON if stored as string
        const data = returns.map(r => ({
            ...r,
            images: r.images
                ? (typeof r.images === 'string' ? JSON.parse(r.images) : r.images)
                : []
        }));

        return res.status(200).json({ success: true, data });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get Seller Returns (seller sees returns for their products) ──────────────
const getSellerReturns = async (req, res) => {
    try {
        const isAdminRole = req.user.role === 'admin';
        const sellerId    = req.user.id;
        let { page = 1, limit = 20, status } = req.query;
        page  = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT DISTINCT
                r.id, r.order_id, r.reason, r.description, r.status,
                r.refund_amount, r.admin_note, r.images, r.created_at,
                u.name AS user_name, u.email AS user_email,
                o.final_amount
            FROM returns r
            INNER JOIN orders o       ON r.order_id = o.id
            INNER JOIN order_items oi ON oi.order_id = o.id
            INNER JOIN products p     ON oi.product_id = p.id
            INNER JOIN users u        ON r.user_id = u.id
            WHERE 1=1
        `;
        const values = [];

        if (!isAdminRole) {
            sql += ` AND p.seller_id = ?`;
            values.push(sellerId);
        }

        if (status) { sql += ` AND r.status = ?`; values.push(status); }

        sql += ` ORDER BY r.created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [returns] = await db.query(sql, values);

        let countSql = `
            SELECT COUNT(DISTINCT r.id) AS total
            FROM returns r
            INNER JOIN orders o       ON r.order_id = o.id
            INNER JOIN order_items oi ON oi.order_id = o.id
            INNER JOIN products p     ON oi.product_id = p.id
            WHERE 1=1
        `;
        const countValues = [];
        if (!isAdminRole) { countSql += ` AND p.seller_id = ?`; countValues.push(sellerId); }
        const [[{ total }]] = await db.query(countSql, countValues);

        const data = returns.map(r => ({
            ...r,
            images: r.images
                ? (typeof r.images === 'string' ? JSON.parse(r.images) : r.images)
                : []
        }));

        return res.status(200).json({
            success: true, total, currentPage: page,
            totalPages: Math.ceil(total / limit), data
        });

    } catch (error) {
        console.error("❌ getSellerReturns Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { requestReturn, getMyReturns, updateReturnStatus, getAllReturns, getSellerReturns };
