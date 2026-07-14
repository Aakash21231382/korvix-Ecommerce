const db = require("../config/db");
const { notifyAdmins } = require("./notificationController");

// ─── Helper: Send notification to a user ─────────────────────────────────────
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

// ─── Place Order ──────────────────────────────────────────────────────────────

const placeOrder = async (req, res) => {

    try {

        const userId = req.user.id;

        const {
            address_id,
            payment_method = "cod",   // "cod" | "online"
            coupon_id = null,
            coupon_code = null,       // frontend coupon code se bhi accept karo
        } = req.body;

        // Validate address
        const [addresses] = await db.query(
            `SELECT * FROM addresses WHERE id = ? AND user_id = ?`,
            [address_id, userId]
        );

        if (addresses.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Address not found"
            });
        }

        // Get cart items from DB (always use server-side cart for security)
        const [cartItems] = await db.query(
            `SELECT
                c.id AS cart_id,
                c.quantity,
                p.id AS product_id,
                p.name,
                p.selling_price,
                p.stock,
                p.seller_id
             FROM cart c
             INNER JOIN products p ON c.product_id = p.id
             WHERE c.user_id = ? AND p.deleted_at IS NULL`,
            [userId]
        );

        if (cartItems.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Cart is empty"
            });
        }

        // Stock check
        for (const item of cartItems) {
            if (item.quantity > item.stock) {
                return res.status(400).json({
                    success: false,
                    message: `Insufficient stock for "${item.name}"`
                });
            }
        }

        // Calculate total
        let total_amount = cartItems.reduce(
            (sum, item) => sum + item.quantity * item.selling_price, 0
        );

        let discount_amount = 0;

        // Resolve coupon — accept either coupon_id or coupon_code
        let resolvedCouponId = coupon_id;
        if (!resolvedCouponId && coupon_code) {
            const [found] = await db.query(
                `SELECT id FROM coupons WHERE code = ? AND is_active = true`,
                [coupon_code.toUpperCase()]
            );
            if (found.length > 0) resolvedCouponId = found[0].id;
        }

        // Apply coupon if provided
        if (resolvedCouponId) {

            const [coupons] = await db.query(
                `SELECT * FROM coupons WHERE id = ? AND is_active = true`,
                [resolvedCouponId]
            );

            if (coupons.length > 0) {

                const coupon = coupons[0];

                const [used] = await db.query(
                    `SELECT id FROM coupon_usage WHERE coupon_id = ? AND user_id = ?`,
                    [resolvedCouponId, userId]
                );

                if (used.length === 0 && total_amount >= coupon.min_order_amount) {

                    if (coupon.discount_type === "percent") {
                        discount_amount = (total_amount * coupon.discount_value) / 100;
                        if (coupon.max_discount) {
                            discount_amount = Math.min(discount_amount, coupon.max_discount);
                        }
                    } else {
                        discount_amount = coupon.discount_value;
                    }

                    discount_amount = Math.min(discount_amount, total_amount);
                }
            }
        }

        const final_amount = total_amount - discount_amount;

        // ─── Commission (10% of final_amount) ────────────────────────────
        const COMMISSION_RATE    = 10;
        const commission_amount  = parseFloat((final_amount * COMMISSION_RATE / 100).toFixed(2));
        const seller_earnings    = parseFloat((final_amount - commission_amount).toFixed(2));

        // Snapshot address
        const addr = addresses[0];
        const address_snapshot = `${addr.full_name}, ${addr.address_line1}${addr.address_line2 ? ", " + addr.address_line2 : ""}, ${addr.city}, ${addr.state} - ${addr.pincode}, ${addr.country}. Phone: ${addr.phone}`;

        // Insert order
        const [orderResult] = await db.query(
            `INSERT INTO orders
             (user_id, address_id, address_snapshot, total_amount,
              discount_amount, final_amount, payment_method, coupon_id)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                userId, address_id, address_snapshot,
                total_amount, discount_amount, final_amount,
                payment_method, resolvedCouponId || null
            ]
        );

        const orderId = orderResult.insertId;

        // Insert order items & reduce stock
        for (const item of cartItems) {

            await db.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, price, subtotal)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.selling_price,
                    item.quantity * item.selling_price
                ]
            );

            // Reduce stock
            await db.query(
                `UPDATE products SET stock = stock - ? WHERE id = ?`,
                [item.quantity, item.product_id]
            );

        }

        // Mark coupon as used
        if (resolvedCouponId && discount_amount > 0) {

            await db.query(
                `INSERT INTO coupon_usage (coupon_id, user_id, order_id)
                 VALUES (?, ?, ?)`,
                [resolvedCouponId, userId, orderId]
            );

            await db.query(
                `UPDATE coupons SET used_count = used_count + 1 WHERE id = ?`,
                [resolvedCouponId]
            );

        }

        // Clear cart
        await db.query(
            `DELETE FROM cart WHERE user_id = ?`,
            [userId]
        );

        // ─── Notify buyer ────────────────────────────────────────────────────
        await sendNotification(
            userId,
            '🎉 Order Placed Successfully',
            `Your order #${orderId} has been placed. Total: ₹${final_amount}. We'll confirm it shortly.`,
            'order',
            { order_id: orderId }
        );

        // ─── Notify each seller (only their products) ─────────────────────
        // Group items by seller_id
        const sellerMap = {};
        for (const item of cartItems) {
            if (!item.seller_id) continue;
            if (!sellerMap[item.seller_id]) sellerMap[item.seller_id] = [];
            sellerMap[item.seller_id].push(item);
        }

        console.log(`[Order #${orderId}] Seller map:`, sellerMap);

        for (const [sellerId, sellerItems] of Object.entries(sellerMap)) {
            const itemNames = sellerItems.map(i => `${i.name} ×${i.quantity}`).join(', ');
            const sellerTotal = sellerItems.reduce((s, i) => s + i.quantity * i.selling_price, 0);
            console.log(`[Order #${orderId}] Notifying seller ${sellerId} for items: ${itemNames}`);
            await sendNotification(
                Number(sellerId),
                '🛒 New Order Received',
                `Order #${orderId} received for your product(s): ${itemNames}. Amount: ₹${sellerTotal}.`,
                'order',
                { order_id: orderId }
            );
        }

        // ─── Notify admins ───────────────────────────────────────────────
        await notifyAdmins(
            `📦 New Order #${orderId}`,
            `New order placed by customer. Total: ₹${final_amount}. Payment: ${payment_method.toUpperCase()}.`,
            'order',
            { order_id: orderId }
        );

        return res.status(201).json({
            success: true,
            message: "Order placed successfully",
            order_id: orderId,
            data: {
                order_id: orderId,
                total_amount,
                discount_amount,
                final_amount,
                payment_method,
                status: "pending"
            }
        });

    } catch (error) {

        console.error("❌ placeOrder Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Get Seller Orders ───────────────────────────────────────────────────────
// Orders jinmein seller ke products hain — admin ke liye ALL orders

const getSellerOrders = async (req, res) => {

    try {

        const isAdminRole = req.user.role === 'admin';
        const sellerId    = req.user.id;

        let { page = 1, limit = 15, status } = req.query;
        page  = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql, values, countSql, countValues;

        if (isAdminRole) {
            // Admin sees ALL orders
            sql = `
                SELECT
                    o.id AS order_id,
                    o.final_amount,
                    o.total_amount,
                    o.discount_amount,
                    o.payment_method,
                    o.payment_status,
                    o.order_status,
                    o.created_at,
                    u.name  AS user_name,
                    u.email AS user_email,
                    u.phone AS user_phone,
                    COUNT(oi.id) AS item_count
                FROM orders o
                INNER JOIN order_items oi ON oi.order_id = o.id
                INNER JOIN users u ON o.user_id = u.id
                WHERE 1=1
            `;
            values = [];
            countSql = `SELECT COUNT(DISTINCT o.id) AS total FROM orders o WHERE 1=1`;
            countValues = [];
        } else {
            // Seller sees only orders containing their products
            sql = `
                SELECT DISTINCT
                    o.id AS order_id,
                    o.final_amount,
                    o.total_amount,
                    o.discount_amount,
                    o.payment_method,
                    o.payment_status,
                    o.order_status,
                    o.created_at,
                    u.name  AS user_name,
                    u.email AS user_email,
                    u.phone AS user_phone,
                    COUNT(oi.id) AS item_count
                FROM orders o
                INNER JOIN order_items oi ON oi.order_id = o.id
                INNER JOIN products p ON oi.product_id = p.id
                INNER JOIN users u ON o.user_id = u.id
                WHERE p.seller_id = ?
            `;
            values = [sellerId];
            countSql = `
                SELECT COUNT(DISTINCT o.id) AS total
                FROM orders o
                INNER JOIN order_items oi ON oi.order_id = o.id
                INNER JOIN products p ON oi.product_id = p.id
                WHERE p.seller_id = ?
            `;
            countValues = [sellerId];
        }

        if (status) {
            sql       += ` AND o.order_status = ?`;
            countSql  += ` AND o.order_status = ?`;
            values.push(status);
            countValues.push(status);
        }

        sql += ` GROUP BY o.id ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [orders]   = await db.query(sql, values);
        const [[count]]  = await db.query(countSql, countValues);

        return res.status(200).json({
            success: true,
            total: count.total,
            currentPage: page,
            totalPages: Math.ceil(count.total / limit),
            data: orders
        });

    } catch (error) {
        console.error("❌ getSellerOrders Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }

};



// ─── Get My Orders ────────────────────────────────────────────────────────────

const getMyOrders = async (req, res) => {

    try {

        const userId = req.user.id;

        let { page = 1, limit = 10, status } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT
                o.id AS order_id,
                o.final_amount,
                o.total_amount,
                o.discount_amount,
                o.payment_method,
                o.payment_status,
                o.order_status,
                o.created_at,
                COUNT(oi.id) AS total_items
            FROM orders o
            LEFT JOIN order_items oi ON o.id = oi.order_id
            WHERE o.user_id = ?
        `;

        let values = [userId];

        if (status) {
            sql += ` AND o.order_status = ?`;
            values.push(status);
        }

        sql += ` GROUP BY o.id ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [orders] = await db.query(sql, values);

        // Count
        let countSql = `SELECT COUNT(*) AS total FROM orders WHERE user_id = ?`;
        let countValues = [userId];

        if (status) {
            countSql += ` AND order_status = ?`;
            countValues.push(status);
        }

        const [[count]] = await db.query(countSql, countValues);

        return res.status(200).json({
            success: true,
            total: count.total,
            currentPage: page,
            totalPages: Math.ceil(count.total / limit),
            data: orders
        });

    } catch (error) {

        console.error("❌ getMyOrders Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Get Order Details ────────────────────────────────────────────────────────

const getOrderById = async (req, res) => {

    try {

        const userId = req.user.id;
        const userRole = req.user.role;   // 'user' | 'seller' | 'admin'
        const { orderId } = req.params;

        let orders;

        if (userRole === "admin") {
            // Admin can view any order — no user_id filter
            [orders] = await db.query(
                `SELECT o.*,
                        u.name  AS customer_name,
                        u.email AS customer_email,
                        u.phone AS customer_phone
                 FROM orders o
                 INNER JOIN users u ON o.user_id = u.id
                 WHERE o.id = ?`,
                [orderId]
            );
        } else if (userRole === "seller") {
            // Seller can only view orders that contain their products
            [orders] = await db.query(
                `SELECT DISTINCT o.*,
                        u.name  AS customer_name,
                        u.email AS customer_email,
                        u.phone AS customer_phone
                 FROM orders o
                 INNER JOIN users u        ON o.user_id = u.id
                 INNER JOIN order_items oi ON oi.order_id = o.id
                 INNER JOIN products p     ON oi.product_id = p.id
                 WHERE o.id = ? AND p.seller_id = ?`,
                [orderId, userId]
            );
        } else {
            // Buyer can only view their own orders
            [orders] = await db.query(
                `SELECT * FROM orders WHERE id = ? AND user_id = ?`,
                [orderId, userId]
            );
        }

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const order = orders[0];

        // Get order items — for seller, only their own products
        let items;
        if (userRole === "seller") {
            [items] = await db.query(
                `SELECT
                    oi.id,
                    oi.quantity,
                    oi.price,
                    oi.subtotal,
                    p.id AS product_id,
                    p.name,
                    p.thumbnail,
                    p.slug,
                    p.sku
                 FROM order_items oi
                 INNER JOIN products p ON oi.product_id = p.id
                 WHERE oi.order_id = ? AND p.seller_id = ?`,
                [orderId, userId]
            );
        } else {
            [items] = await db.query(
                `SELECT
                    oi.id,
                    oi.quantity,
                    oi.price,
                    oi.subtotal,
                    p.id AS product_id,
                    p.name,
                    p.thumbnail,
                    p.slug,
                    p.sku
                 FROM order_items oi
                 INNER JOIN products p ON oi.product_id = p.id
                 WHERE oi.order_id = ?`,
                [orderId]
            );
        }

        order.items = items;

        return res.status(200).json({
            success: true,
            data: order
        });

    } catch (error) {

        console.error("❌ getOrderById Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Cancel Order ─────────────────────────────────────────────────────────────

const cancelOrder = async (req, res) => {

    try {

        const userId = req.user.id;
        const { orderId } = req.params;

        const [orders] = await db.query(
            `SELECT * FROM orders WHERE id = ? AND user_id = ?`,
            [orderId, userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        const order = orders[0];

        // Only pending/confirmed orders can be cancelled
        if (!["pending", "confirmed"].includes(order.order_status)) {
            return res.status(400).json({
                success: false,
                message: `Order cannot be cancelled. Current status: ${order.order_status}`
            });
        }

        // Restore stock
        const [items] = await db.query(
            `SELECT product_id, quantity FROM order_items WHERE order_id = ?`,
            [orderId]
        );

        for (const item of items) {
            await db.query(
                `UPDATE products SET stock = stock + ? WHERE id = ?`,
                [item.quantity, item.product_id]
            );
        }

        await db.query(
            `UPDATE orders SET order_status = 'cancelled' WHERE id = ?`,
            [orderId]
        );

        // ─── Notify buyer ────────────────────────────────────────────────
        await sendNotification(
            userId,
            'Order Cancelled',
            `Your order #${orderId} has been cancelled successfully.`,
            'order',
            { order_id: Number(orderId) }
        );

        // ─── Notify each seller (only their items) ────────────────────────
        const [cancelledSellerItems] = await db.query(
            `SELECT p.seller_id, p.name, oi.quantity, oi.price
             FROM order_items oi
             INNER JOIN products p ON oi.product_id = p.id
             WHERE oi.order_id = ? AND p.seller_id IS NOT NULL`,
            [orderId]
        );
        const cancelSellerMap = {};
        for (const row of cancelledSellerItems) {
            if (!cancelSellerMap[row.seller_id]) cancelSellerMap[row.seller_id] = [];
            cancelSellerMap[row.seller_id].push(row);
        }
        for (const [sellerId, sellerItems] of Object.entries(cancelSellerMap)) {
            const itemNames = sellerItems.map(i => `${i.name} ×${i.quantity}`).join(', ');
            const sellerTotal = sellerItems.reduce((s, i) => s + i.quantity * i.price, 0);
            await sendNotification(
                Number(sellerId),
                `❌ Order #${orderId} Cancelled`,
                `Order #${orderId} has been cancelled by the customer. Your items: ${itemNames}. Amount: ₹${sellerTotal}.`,
                'order',
                { order_id: Number(orderId) }
            );
        }

        // ─── Notify admins ───────────────────────────────────────────────
        await notifyAdmins(
            `❌ Order #${orderId} Cancelled`,
            `Order #${orderId} was cancelled by the customer.`,
            'order',
            { order_id: Number(orderId) }
        );

        return res.status(200).json({
            success: true,
            message: "Order cancelled successfully"
        });

    } catch (error) {

        console.error("❌ cancelOrder Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Update Order Status (Admin) ──────────────────────────────────────────────

const updateOrderStatus = async (req, res) => {

    try {

        const { orderId } = req.params;
        const { order_status, payment_status } = req.body;

        const validOrderStatus = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
        const validPaymentStatus = ["pending", "paid", "failed", "refunded"];

        if (order_status && !validOrderStatus.includes(order_status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status"
            });
        }

        if (payment_status && !validPaymentStatus.includes(payment_status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        const [orders] = await db.query(
            `SELECT id FROM orders WHERE id = ?`,
            [orderId]
        );

        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found"
            });
        }

        await db.query(
            `UPDATE orders
             SET
                order_status = COALESCE(?, order_status),
                payment_status = COALESCE(?, payment_status)
             WHERE id = ?`,
            [order_status || null, payment_status || null, orderId]
        );

        // ─── Notify buyer about status change ────────────────────────────
        const [[orderRow]] = await db.query(
            `SELECT user_id FROM orders WHERE id = ?`, [orderId]
        );
        if (orderRow) {
            const statusMessages = {
                confirmed:  `Your order #${orderId} has been confirmed! 🎉`,
                shipped:    `Your order #${orderId} has been shipped and is on its way! 🚚`,
                delivered:  `Your order #${orderId} has been delivered. Enjoy your purchase! 📦`,
                cancelled:  `Your order #${orderId} has been cancelled.`,
            };
            const msg = statusMessages[order_status];
            if (msg) {
                await sendNotification(
                    orderRow.user_id,
                    `Order ${order_status ? order_status.charAt(0).toUpperCase() + order_status.slice(1) : 'Updated'}`,
                    msg,
                    'order',
                    { order_id: Number(orderId) }
                );
            }

            // ─── Notify each seller (only their items) ────────────────────
            if (order_status) {
                const [statusSellerItems] = await db.query(
                    `SELECT p.seller_id, p.name, oi.quantity, oi.price
                     FROM order_items oi
                     INNER JOIN products p ON oi.product_id = p.id
                     WHERE oi.order_id = ? AND p.seller_id IS NOT NULL`,
                    [orderId]
                );
                const statusSellerMap = {};
                for (const row of statusSellerItems) {
                    if (!statusSellerMap[row.seller_id]) statusSellerMap[row.seller_id] = [];
                    statusSellerMap[row.seller_id].push(row);
                }
                const statusLabel = order_status.charAt(0).toUpperCase() + order_status.slice(1);
                const sellerStatusEmoji = {
                    confirmed: '✅', shipped: '🚚', delivered: '📦', cancelled: '❌', pending: '⏳'
                };
                const emoji = sellerStatusEmoji[order_status] || '🔔';
                for (const [sellerId, sellerItems] of Object.entries(statusSellerMap)) {
                    const itemNames = sellerItems.map(i => `${i.name} ×${i.quantity}`).join(', ');
                    const sellerTotal = sellerItems.reduce((s, i) => s + i.quantity * i.price, 0);
                    await sendNotification(
                        Number(sellerId),
                        `${emoji} Order #${orderId} ${statusLabel}`,
                        `Order #${orderId} is now "${order_status}". Your items: ${itemNames}. Amount: ₹${sellerTotal}.`,
                        'order',
                        { order_id: Number(orderId) }
                    );
                }
            }
        }

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully"
        });

    } catch (error) {

        console.error("❌ updateOrderStatus Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Get All Orders (Admin) ───────────────────────────────────────────────────

const getAllOrders = async (req, res) => {

    try {

        let { page = 1, limit = 10, status, payment_status } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;

        let sql = `
            SELECT
                o.id AS order_id,
                o.final_amount,
                o.payment_method,
                o.payment_status,
                o.order_status,
                o.created_at,
                u.name AS customer_name,
                u.email AS customer_email,
                u.phone AS customer_phone
            FROM orders o
            INNER JOIN users u ON o.user_id = u.id
            WHERE 1=1
        `;

        let values = [];

        if (status) {
            sql += ` AND o.order_status = ?`;
            values.push(status);
        }

        if (payment_status) {
            sql += ` AND o.payment_status = ?`;
            values.push(payment_status);
        }

        sql += ` ORDER BY o.created_at DESC LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [orders] = await db.query(sql, values);

        let countSql = `SELECT COUNT(*) AS total FROM orders WHERE 1=1`;
        let countValues = [];

        if (status) {
            countSql += ` AND order_status = ?`;
            countValues.push(status);
        }

        if (payment_status) {
            countSql += ` AND payment_status = ?`;
            countValues.push(payment_status);
        }

        const [[count]] = await db.query(countSql, countValues);

        return res.status(200).json({
            success: true,
            total: count.total,
            currentPage: page,
            totalPages: Math.ceil(count.total / limit),
            data: orders
        });

    } catch (error) {

        console.error("❌ getAllOrders Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Update Order Status (Seller / Admin) ────────────────────────────────────
// Seller: sirf apne products wale orders; Admin: koi bhi order
// Allowed transitions: pending→confirmed, confirmed→shipped, shipped→delivered

const updateSellerOrderStatus = async (req, res) => {

    try {

        const isAdminRole = req.user.role === 'admin';
        const sellerId    = req.user.id;
        const { orderId } = req.params;
        const { order_status } = req.body;

        const allowedStatus = ["confirmed", "shipped", "delivered"];

        if (!order_status || !allowedStatus.includes(order_status)) {
            return res.status(400).json({
                success: false,
                message: `Status must be one of: ${allowedStatus.join(', ')}`
            });
        }

        let orderRow;

        if (isAdminRole) {
            // Admin can update any order
            const [rows] = await db.query(
                `SELECT id, order_status, user_id FROM orders WHERE id = ?`,
                [orderId]
            );
            if (rows.length === 0) {
                return res.status(404).json({ success: false, message: "Order not found" });
            }
            orderRow = rows[0];
        } else {
            // Seller can only update orders that contain their products
            const [rows] = await db.query(
                `SELECT DISTINCT o.id, o.order_status, o.user_id
                 FROM orders o
                 INNER JOIN order_items oi ON oi.order_id = o.id
                 INNER JOIN products p     ON oi.product_id = p.id
                 WHERE o.id = ? AND p.seller_id = ?`,
                [orderId, sellerId]
            );
            if (rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Order not found or you don't have access to this order"
                });
            }
            orderRow = rows[0];
        }

        const currentStatus = orderRow.order_status;
        const buyerUserId   = orderRow.user_id;

        // Prevent going backwards
        const statusOrder = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
        const currentIdx  = statusOrder.indexOf(currentStatus);
        const newIdx      = statusOrder.indexOf(order_status);

        if (newIdx <= currentIdx) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from "${currentStatus}" to "${order_status}"`
            });
        }

        // Update status
        await db.query(
            `UPDATE orders SET order_status = ? WHERE id = ?`,
            [order_status, orderId]
        );

        // ─── Notify buyer ─────────────────────────────────────────────────
        const statusMessages = {
            confirmed: `Your order #${orderId} has been confirmed! 🎉`,
            shipped:   `Your order #${orderId} has been shipped and is on its way! 🚚`,
            delivered: `Your order #${orderId} has been delivered. Enjoy your purchase! 📦`,
        };
        await sendNotification(
            buyerUserId,
            `Order ${order_status.charAt(0).toUpperCase() + order_status.slice(1)}`,
            statusMessages[order_status],
            'order',
            { order_id: Number(orderId) }
        );

        return res.status(200).json({
            success: true,
            message: `Order status updated to "${order_status}"`
        });

    } catch (error) {

        console.error("❌ updateSellerOrderStatus Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


module.exports = {
    placeOrder,
    getMyOrders,
    getSellerOrders,
    getOrderById,
    cancelOrder,
    updateOrderStatus,
    updateSellerOrderStatus,
    getAllOrders
};
