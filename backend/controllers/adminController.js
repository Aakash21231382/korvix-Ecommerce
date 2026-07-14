const db = require("../config/db");

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
const getDashboardStats = async (req, res) => {
    try {

        const [[users]] = await db.query(
            `SELECT COUNT(*) AS total,
                    SUM(is_verified = 1) AS verified,
                    SUM(DATE(created_at) = CURDATE()) AS today
             FROM users`
        );

        const [[orders]] = await db.query(
            `SELECT COUNT(*) AS total,
                    SUM(order_status = 'pending') AS pending,
                    SUM(order_status = 'delivered') AS delivered,
                    SUM(order_status = 'cancelled') AS cancelled,
                    SUM(DATE(created_at) = CURDATE()) AS today
             FROM orders`
        );

        const [[revenue]] = await db.query(
            `SELECT
                COALESCE(SUM(final_amount), 0)             AS total_revenue,
                COALESCE(SUM(final_amount * 0.10), 0)      AS total_commission,
                COALESCE(SUM(final_amount * 0.90), 0)      AS total_seller_earnings,
                COALESCE(SUM(CASE WHEN DATE(created_at) = CURDATE() THEN final_amount      END), 0) AS today_revenue,
                COALESCE(SUM(CASE WHEN DATE(created_at) = CURDATE() THEN final_amount*0.10 END), 0) AS today_commission,
                COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW()) THEN final_amount      END), 0) AS monthly_revenue,
                COALESCE(SUM(CASE WHEN MONTH(created_at) = MONTH(NOW()) AND YEAR(created_at) = YEAR(NOW()) THEN final_amount*0.10 END), 0) AS monthly_commission
             FROM orders WHERE payment_status = 'paid'`
        );

        const [[products]] = await db.query(
            `SELECT COUNT(*) AS total,
                    SUM(status = 'active') AS active,
                    SUM(stock <= 5) AS low_stock,
                    SUM(stock = 0) AS out_of_stock
             FROM products WHERE deleted_at IS NULL`
        );

        const [recentOrders] = await db.query(
            `SELECT o.id, o.final_amount, o.order_status, o.payment_status,
                    o.created_at, u.name AS customer
             FROM orders o
             INNER JOIN users u ON o.user_id = u.id
             ORDER BY o.created_at DESC LIMIT 5`
        );

        const [topProducts] = await db.query(
            `SELECT p.name, SUM(oi.quantity) AS sold, SUM(oi.subtotal) AS revenue
             FROM order_items oi
             INNER JOIN products p ON oi.product_id = p.id
             GROUP BY p.id ORDER BY sold DESC LIMIT 5`
        );

        return res.status(200).json({
            success: true,
            data: {
                users,
                orders,
                revenue,
                products,
                recentOrders,
                topProducts
            }
        });

    } catch (error) {
        console.error("❌ getDashboardStats Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Sales Report ─────────────────────────────────────────────────────────────
const getSalesReport = async (req, res) => {
    try {
        const { from, to, group_by = "day" } = req.query;

        const fromDate = from || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
        const toDate = to || new Date().toISOString().split("T")[0];

        const format = group_by === "month" ? "%Y-%m" : group_by === "week" ? "%Y-%u" : "%Y-%m-%d";

        const [sales] = await db.query(
            `SELECT
                DATE_FORMAT(created_at, ?) AS period,
                COUNT(*) AS orders,
                COALESCE(SUM(final_amount), 0) AS revenue,
                COALESCE(SUM(discount_amount), 0) AS discounts
             FROM orders
             WHERE DATE(created_at) BETWEEN ? AND ?
             AND payment_status = 'paid'
             GROUP BY period ORDER BY period ASC`,
            [format, fromDate, toDate]
        );

        const [[totals]] = await db.query(
            `SELECT
                COUNT(*) AS total_orders,
                COALESCE(SUM(final_amount), 0) AS total_revenue,
                COALESCE(AVG(final_amount), 0) AS avg_order_value
             FROM orders
             WHERE DATE(created_at) BETWEEN ? AND ?
             AND payment_status = 'paid'`,
            [fromDate, toDate]
        );

        return res.status(200).json({
            success: true,
            period: { from: fromDate, to: toDate },
            summary: totals,
            data: sales
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── User Management ──────────────────────────────────────────────────────────
const getAllUsers = async (req, res) => {
    try {
        let { page = 1, limit = 20, search, status } = req.query;
        page = parseInt(page); limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT id, name, email, phone, role, is_verified, is_active, created_at
            FROM users WHERE 1=1
        `;
        let values = [];

        if (search) {
            sql += ` AND (name LIKE ? OR email LIKE ? OR phone LIKE ?)`;
            const k = `%${search}%`;
            values.push(k, k, k);
        }
        if (status === "active") { sql += ` AND is_active = true`; }
        if (status === "inactive") { sql += ` AND is_active = false`; }

        sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [users] = await db.query(sql, values);

        return res.status(200).json({ success: true, data: users });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Toggle User Status ───────────────────────────────────────────────────────
const toggleUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        const [users] = await db.query(`SELECT is_active FROM users WHERE id = ?`, [userId]);

        if (users.length === 0) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        await db.query(
            `UPDATE users SET is_active = ? WHERE id = ?`,
            [!users[0].is_active, userId]
        );

        return res.status(200).json({
            success: true,
            message: `User ${users[0].is_active ? "deactivated" : "activated"} successfully`
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Low Stock Alert ──────────────────────────────────────────────────────────
const getLowStockProducts = async (req, res) => {
    try {
        const [products] = await db.query(
            `SELECT id, name, stock, min_stock, sku
             FROM products
             WHERE stock <= min_stock AND deleted_at IS NULL
             ORDER BY stock ASC`
        );

        return res.status(200).json({ success: true, count: products.length, data: products });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get Sellers List (for product assignment) ────────────────────────────────
const getSellers = async (req, res) => {
    try {
        const [sellers] = await db.query(
            `SELECT id, name, email, phone FROM users WHERE role = 'seller' AND is_active = 1 ORDER BY name ASC`
        );
        return res.status(200).json({ success: true, data: sellers });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Seller Earnings Stats ────────────────────────────────────────────────────
const getSellerEarnings = async (req, res) => {
    try {
        const isAdminRole = req.user.role === 'admin';
        const sellerId    = req.user.id;
        const COMMISSION  = 0.10;

        // Admin → all orders platform-wide; Seller → only their products
        let sql, params;

        if (isAdminRole) {
            sql = `
                SELECT
                    COUNT(DISTINCT o.id)                                                    AS total_orders,
                    COALESCE(SUM(oi.subtotal), 0)                                           AS gross_revenue,
                    COALESCE(SUM(oi.subtotal * ?), 0)                                       AS commission_paid,
                    COALESCE(SUM(oi.subtotal * ?), 0)                                       AS net_earnings,
                    COALESCE(SUM(CASE WHEN MONTH(o.created_at)=MONTH(NOW()) AND YEAR(o.created_at)=YEAR(NOW())
                                  THEN oi.subtotal * ? END), 0)                             AS this_month_earnings,
                    COALESCE(SUM(CASE WHEN DATE(o.created_at)=CURDATE()
                                  THEN oi.subtotal * ? END), 0)                             AS today_earnings
                FROM order_items oi
                INNER JOIN orders o ON oi.order_id = o.id
                WHERE o.payment_status = 'paid'`;
            params = [COMMISSION, 1 - COMMISSION, 1 - COMMISSION, 1 - COMMISSION];
        } else {
            sql = `
                SELECT
                    COUNT(DISTINCT o.id)                                                    AS total_orders,
                    COALESCE(SUM(oi.subtotal), 0)                                           AS gross_revenue,
                    COALESCE(SUM(oi.subtotal * ?), 0)                                       AS commission_paid,
                    COALESCE(SUM(oi.subtotal * ?), 0)                                       AS net_earnings,
                    COALESCE(SUM(CASE WHEN MONTH(o.created_at)=MONTH(NOW()) AND YEAR(o.created_at)=YEAR(NOW())
                                  THEN oi.subtotal * ? END), 0)                             AS this_month_earnings,
                    COALESCE(SUM(CASE WHEN DATE(o.created_at)=CURDATE()
                                  THEN oi.subtotal * ? END), 0)                             AS today_earnings
                FROM order_items oi
                INNER JOIN products p ON oi.product_id = p.id
                INNER JOIN orders   o ON oi.order_id   = o.id
                WHERE p.seller_id = ? AND o.payment_status = 'paid'`;
            params = [COMMISSION, 1 - COMMISSION, 1 - COMMISSION, 1 - COMMISSION, sellerId];
        }

        const [[stats]] = await db.query(sql, params);

        // Product count
        const [[prodRow]] = isAdminRole
            ? await db.query(`SELECT COUNT(*) AS total FROM products WHERE deleted_at IS NULL`)
            : await db.query(`SELECT COUNT(*) AS total FROM products WHERE seller_id = ? AND deleted_at IS NULL`, [sellerId]);

        return res.status(200).json({
            success: true,
            data: { ...stats, total_products: prodRow?.total || 0 }
        });

    } catch (error) {
        console.error("❌ getSellerEarnings Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Seller Sales Report ──────────────────────────────────────────────────────
const getSellerSalesReport = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const { from, to, group_by = "day" } = req.query;

        const fromDate = from || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
        const toDate   = to   || new Date().toISOString().split("T")[0];

        const format = group_by === "month" ? "%Y-%m" : group_by === "week" ? "%Y-%u" : "%Y-%m-%d";

        const [sales] = await db.query(
            `SELECT
                DATE_FORMAT(o.created_at, ?) AS period,
                COUNT(DISTINCT o.id)          AS orders,
                COALESCE(SUM(oi.subtotal), 0) AS revenue,
                COALESCE(SUM(o.discount_amount * (oi.subtotal / o.final_amount)), 0) AS discounts
             FROM order_items oi
             INNER JOIN products p ON oi.product_id = p.id
             INNER JOIN orders o   ON oi.order_id   = o.id
             WHERE p.seller_id = ?
               AND DATE(o.created_at) BETWEEN ? AND ?
               AND o.payment_status = 'paid'
             GROUP BY period
             ORDER BY period ASC`,
            [format, sellerId, fromDate, toDate]
        );

        const [[totals]] = await db.query(
            `SELECT
                COUNT(DISTINCT o.id)          AS total_orders,
                COALESCE(SUM(oi.subtotal), 0) AS total_revenue,
                COALESCE(AVG(oi.subtotal), 0) AS avg_order_value
             FROM order_items oi
             INNER JOIN products p ON oi.product_id = p.id
             INNER JOIN orders o   ON oi.order_id   = o.id
             WHERE p.seller_id = ?
               AND DATE(o.created_at) BETWEEN ? AND ?
               AND o.payment_status = 'paid'`,
            [sellerId, fromDate, toDate]
        );

        return res.status(200).json({
            success: true,
            period: { from: fromDate, to: toDate },
            summary: totals,
            data: sales
        });

    } catch (error) {
        console.error("❌ getSellerSalesReport Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = {
    getDashboardStats,
    getSalesReport,
    getAllUsers,
    toggleUserStatus,
    getLowStockProducts,
    getSellers,
    getSellerEarnings,
    getSellerSalesReport
};
