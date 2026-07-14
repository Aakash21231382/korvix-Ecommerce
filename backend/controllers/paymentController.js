const Razorpay = require("razorpay");
const crypto = require("crypto");
const db = require("../config/db");

const getRazorpay = () => new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// ─── Create Razorpay Order ────────────────────────────────────────────────────
const createRazorpayOrder = async (req, res) => {
    try {
        const razorpay = getRazorpay();
        const userId = req.user.id;
        const { order_id } = req.body;

        const [orders] = await db.query(
            `SELECT * FROM orders WHERE id = ? AND user_id = ?`,
            [order_id, userId]
        );

        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: "Order not found" });
        }

        const order = orders[0];

        if (order.payment_status === "paid") {
            return res.status(400).json({ success: false, message: "Order already paid" });
        }

        // Amount in paise (multiply by 100)
        const amount = Math.round(order.final_amount * 100);

        const rzpOrder = await razorpay.orders.create({
            amount,
            currency: "INR",
            receipt: `order_${order_id}`,
            notes: { order_id, user_id: userId }
        });

        // Save razorpay order id — INSERT or UPDATE if already exists
        await db.query(
            `INSERT INTO payments (order_id, user_id, razorpay_order_id, amount, currency, status)
             VALUES (?, ?, ?, ?, 'INR', 'created')
             ON DUPLICATE KEY UPDATE
               razorpay_order_id = VALUES(razorpay_order_id),
               status = VALUES(status)`,
            [order_id, userId, rzpOrder.id, order.final_amount]
        );

        return res.status(200).json({
            success: true,
            data: {
                razorpay_order_id: rzpOrder.id,
                amount: rzpOrder.amount,
                currency: rzpOrder.currency,
                key_id: process.env.RAZORPAY_KEY_ID,
                order_id,
                user_name: req.user.name,
                user_email: req.user.email,
                user_phone: req.user.phone
            }
        });

    } catch (error) {
        console.error("❌ createRazorpayOrder Error:", error.message);
        return res.status(500).json({ success: false, message: "Payment initiation failed" });
    }
};

// ─── Verify Payment ───────────────────────────────────────────────────────────
const verifyPayment = async (req, res) => {
    try {
        const razorpay = getRazorpay();
        const userId = req.user.id;
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;

        // Signature verification
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ success: false, message: "Invalid payment signature" });
        }

        // Fetch payment details from Razorpay
        const payment = await razorpay.payments.fetch(razorpay_payment_id);

        // Update payment record
        await db.query(
            `UPDATE payments
             SET razorpay_payment_id = ?,
                 razorpay_signature = ?,
                 status = 'paid',
                 method = ?
             WHERE razorpay_order_id = ?`,
            [razorpay_payment_id, razorpay_signature, payment.method, razorpay_order_id]
        );

        // Update order payment status
        await db.query(
            `UPDATE orders SET payment_status = 'paid', order_status = 'confirmed'
             WHERE id = ? AND user_id = ?`,
            [order_id, userId]
        );

        // Create shipment entry
        await db.query(
            `INSERT IGNORE INTO shipments (order_id, status) VALUES (?, 'pending')`,
            [order_id]
        );

        // Send notification
        await db.query(
            `INSERT INTO notifications (user_id, title, message, type, data)
             VALUES (?, ?, ?, 'payment', ?)`,
            [
                userId,
                "Payment Successful",
                `Your payment of ₹${payment.amount / 100} was successful. Order #${order_id} confirmed.`,
                JSON.stringify({ order_id })
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Payment verified successfully",
            data: { order_id, payment_id: razorpay_payment_id }
        });

    } catch (error) {
        console.error("❌ verifyPayment Error:", error.message);
        return res.status(500).json({ success: false, message: "Payment verification failed" });
    }
};

// ─── Razorpay Webhook ─────────────────────────────────────────────────────────
const razorpayWebhook = async (req, res) => {
    try {
        const signature = req.headers["x-razorpay-signature"];
        const body = JSON.stringify(req.body);

        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body)
            .digest("hex");

        if (signature !== expectedSignature) {
            return res.status(400).json({ success: false });
        }

        const event = req.body.event;
        const payload = req.body.payload?.payment?.entity;

        if (event === "payment.captured") {
            await db.query(
                `UPDATE payments SET status = 'paid' WHERE razorpay_payment_id = ?`,
                [payload.id]
            );
        }

        if (event === "payment.failed") {
            await db.query(
                `UPDATE payments SET status = 'failed' WHERE razorpay_order_id = ?`,
                [payload.order_id]
            );
        }

        return res.status(200).json({ success: true });

    } catch (error) {
        console.error("❌ Webhook Error:", error.message);
        return res.status(500).json({ success: false });
    }
};

// ─── Refund Payment ───────────────────────────────────────────────────────────
const refundPayment = async (req, res) => {
    try {
        const razorpay = getRazorpay();
        const { order_id, amount } = req.body;

        const [payments] = await db.query(
            `SELECT * FROM payments WHERE order_id = ? AND status = 'paid'`,
            [order_id]
        );

        if (payments.length === 0) {
            return res.status(404).json({ success: false, message: "No paid payment found" });
        }

        const payment = payments[0];
        const refundAmount = amount ? Math.round(amount * 100) : Math.round(payment.amount * 100);

        const refund = await razorpay.payments.refund(payment.razorpay_payment_id, {
            amount: refundAmount,
            notes: { order_id }
        });

        await db.query(
            `UPDATE payments
             SET status = 'refunded', refund_id = ?, refund_amount = ?
             WHERE order_id = ?`,
            [refund.id, refundAmount / 100, order_id]
        );

        await db.query(
            `UPDATE orders SET payment_status = 'refunded' WHERE id = ?`,
            [order_id]
        );

        return res.status(200).json({
            success: true,
            message: "Refund initiated successfully",
            refund_id: refund.id
        });

    } catch (error) {
        console.error("❌ refundPayment Error:", error.message);
        return res.status(500).json({ success: false, message: "Refund failed" });
    }
};

// ─── Get Payment Details ──────────────────────────────────────────────────────
const getPaymentDetails = async (req, res) => {
    try {
        const { orderId } = req.params;

        const [payments] = await db.query(
            `SELECT p.*, o.order_status, o.payment_status
             FROM payments p
             INNER JOIN orders o ON p.order_id = o.id
             WHERE p.order_id = ? AND o.user_id = ?`,
            [orderId, req.user.id]
        );

        if (payments.length === 0) {
            return res.status(404).json({ success: false, message: "Payment not found" });
        }

        return res.status(200).json({ success: true, data: payments[0] });

    } catch (error) {
        console.error("❌ getPaymentDetails Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = {
    createRazorpayOrder,
    verifyPayment,
    razorpayWebhook,
    refundPayment,
    getPaymentDetails
};
