const db = require("../config/db");

// ─── Helper: notify a user ────────────────────────────────────────────────────
const sendNotification = async (userId, title, message, type = "review", data = null) => {
    try {
        await db.query(
            `INSERT INTO notifications (user_id, title, message, type, data) VALUES (?, ?, ?, ?, ?)`,
            [userId, title, message, type, data ? JSON.stringify(data) : null]
        );
    } catch (e) {
        console.error("❌ sendNotification Error:", e.message);
    }
};

// ─── Add Review ───────────────────────────────────────────────────────────────
const addReview = async (req, res) => {
    try {
        const userId = req.user.id;
        const { product_id, order_id, rating, title, comment } = req.body;

        // Check order belongs to user and is delivered
        const [orders] = await db.query(
            `SELECT id FROM orders
             WHERE id = ? AND user_id = ? AND order_status = 'delivered'`,
            [order_id, userId]
        );

        if (orders.length === 0) {
            return res.status(400).json({
                success: false,
                message: "You can only review delivered orders"
            });
        }

        // Check product was in this order
        const [items] = await db.query(
            `SELECT id FROM order_items WHERE order_id = ? AND product_id = ?`,
            [order_id, product_id]
        );

        if (items.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Product not found in this order"
            });
        }

        // Already reviewed?
        const [existing] = await db.query(
            `SELECT id FROM reviews WHERE user_id = ? AND product_id = ? AND order_id = ?`,
            [userId, product_id, order_id]
        );

        if (existing.length > 0) {
            return res.status(409).json({
                success: false,
                message: "You have already reviewed this product"
            });
        }

        await db.query(
            `INSERT INTO reviews (user_id, product_id, order_id, rating, title, comment)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [userId, product_id, order_id, rating, title || null, comment || null]
        );

        // Update product average rating
        await db.query(
            `UPDATE products
             SET avg_rating = (
                 SELECT AVG(rating) FROM reviews
                 WHERE product_id = ? AND is_approved = true
             ),
             review_count = (
                 SELECT COUNT(*) FROM reviews
                 WHERE product_id = ? AND is_approved = true
             )
             WHERE id = ?`,
            [product_id, product_id, product_id]
        );

        // ─── Notify seller ────────────────────────────────────────────────
        const [[product]] = await db.query(
            `SELECT seller_id, name FROM products WHERE id = ?`,
            [product_id]
        );
        if (product?.seller_id) {
            const stars = '⭐'.repeat(rating);
            await sendNotification(
                product.seller_id,
                `${stars} New Review on "${product.name}"`,
                `A customer gave ${rating}/5 stars${title ? ': "' + title + '"' : ''}. Check your reviews dashboard.`,
                'review',
                { product_id, order_id }
            );
        }

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully"
        });

    } catch (error) {
        console.error("❌ addReview Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get Product Reviews ──────────────────────────────────────────────────────
const getProductReviews = async (req, res) => {
    try {
        const { productId } = req.params;
        let { page = 1, limit = 10, rating, sort = "latest" } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT
                r.id, r.rating, r.title, r.comment, r.helpful_count,
                r.images, r.is_verified, r.created_at,
                u.name AS user_name
            FROM reviews r
            INNER JOIN users u ON r.user_id = u.id
            WHERE r.product_id = ? AND r.is_approved = true
        `;
        let values = [productId];

        if (rating) {
            sql += ` AND r.rating = ?`;
            values.push(rating);
        }

        sql += sort === "helpful"
            ? ` ORDER BY r.helpful_count DESC`
            : ` ORDER BY r.created_at DESC`;

        sql += ` LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [reviews] = await db.query(sql, values);

        // Rating summary
        const [summary] = await db.query(
            `SELECT
                AVG(rating) AS avg_rating,
                COUNT(*) AS total,
                SUM(rating = 5) AS five_star,
                SUM(rating = 4) AS four_star,
                SUM(rating = 3) AS three_star,
                SUM(rating = 2) AS two_star,
                SUM(rating = 1) AS one_star
             FROM reviews WHERE product_id = ? AND is_approved = true`,
            [productId]
        );

        return res.status(200).json({
            success: true,
            summary: summary[0],
            currentPage: page,
            data: reviews
        });

    } catch (error) {
        console.error("❌ getProductReviews Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Mark Review Helpful ──────────────────────────────────────────────────────
const markHelpful = async (req, res) => {
    try {
        const { reviewId } = req.params;

        await db.query(
            `UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id = ?`,
            [reviewId]
        );

        return res.status(200).json({ success: true, message: "Marked as helpful" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Delete Review ────────────────────────────────────────────────────────────
const deleteReview = async (req, res) => {
    try {
        const userId = req.user.id;
        const { reviewId } = req.params;

        const [reviews] = await db.query(
            `SELECT * FROM reviews WHERE id = ? AND user_id = ?`,
            [reviewId, userId]
        );

        if (reviews.length === 0) {
            return res.status(404).json({ success: false, message: "Review not found" });
        }

        await db.query(`DELETE FROM reviews WHERE id = ?`, [reviewId]);

        return res.status(200).json({ success: true, message: "Review deleted" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get My Reviews ───────────────────────────────────────────────────────────
const getMyReviews = async (req, res) => {
    try {
        const userId = req.user.id;

        const [reviews] = await db.query(
            `SELECT r.*, p.name AS product_name, p.thumbnail
             FROM reviews r
             INNER JOIN products p ON r.product_id = p.id
             WHERE r.user_id = ?
             ORDER BY r.created_at DESC`,
            [userId]
        );

        return res.status(200).json({ success: true, data: reviews });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get Seller Reviews (seller sees reviews on their products; admin sees all) ─
const getSellerReviews = async (req, res) => {
    try {
        const isAdminRole = req.user.role === 'admin';
        const sellerId    = req.user.id;
        let { page = 1, limit = 20, rating } = req.query;
        page  = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT
                r.id, r.rating, r.title, r.comment, r.helpful_count,
                r.is_approved, r.created_at,
                u.name AS user_name,
                p.name AS product_name, p.thumbnail, p.id AS product_id
            FROM reviews r
            INNER JOIN products p ON r.product_id = p.id
            INNER JOIN users u    ON r.user_id = u.id
            WHERE 1=1
        `;
        const values = [];

        if (!isAdminRole) {
            sql += ` AND p.seller_id = ?`;
            values.push(sellerId);
        }

        if (rating) { sql += ` AND r.rating = ?`; values.push(Number(rating)); }

        sql += ` ORDER BY r.created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [reviews] = await db.query(sql, values);

        let countSql = `SELECT COUNT(*) AS total FROM reviews r INNER JOIN products p ON r.product_id = p.id WHERE 1=1`;
        const countValues = [];
        if (!isAdminRole) { countSql += ` AND p.seller_id = ?`; countValues.push(sellerId); }
        const [[{ total }]] = await db.query(countSql, countValues);

        return res.status(200).json({
            success: true, total, currentPage: page,
            totalPages: Math.ceil(total / limit), data: reviews
        });

    } catch (error) {
        console.error("❌ getSellerReviews Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = {
    addReview,
    getProductReviews,
    markHelpful,
    deleteReview,
    getMyReviews,
    getSellerReviews
};
