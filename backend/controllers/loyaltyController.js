const db = require("../config/db");

const EARN_RATE = 1;    // 1 point per ₹10 spent
const REDEEM_RATE = 0.25; // 1 point = ₹0.25

// ─── Get Loyalty Points ───────────────────────────────────────────────────────
const getLoyaltyPoints = async (req, res) => {
    try {
        const userId = req.user.id;

        await db.query(
            `INSERT IGNORE INTO loyalty_points (user_id, points) VALUES (?, 0)`,
            [userId]
        );

        const [[points]] = await db.query(
            `SELECT * FROM loyalty_points WHERE user_id = ?`, [userId]
        );

        const [history] = await db.query(
            `SELECT * FROM loyalty_transactions WHERE user_id = ?
             ORDER BY created_at DESC LIMIT 20`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            points: points.points,
            value: (points.points * REDEEM_RATE).toFixed(2),
            history
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Earn Points (called after order delivered) ───────────────────────────────
const earnPoints = async (userId, orderId, amount) => {
    const points = Math.floor(amount / 10) * EARN_RATE;
    if (points <= 0) return;

    await db.query(
        `INSERT INTO loyalty_points (user_id, points) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE points = points + ?`,
        [userId, points, points]
    );

    await db.query(
        `INSERT INTO loyalty_transactions (user_id, type, points, description, reference)
         VALUES (?, 'earn', ?, ?, ?)`,
        [userId, points, `Earned on order #${orderId}`, `order_${orderId}`]
    );
};

// ─── Redeem Points ────────────────────────────────────────────────────────────
const redeemPoints = async (req, res) => {
    try {
        const userId = req.user.id;
        const { points } = req.body;

        const [[loyalty]] = await db.query(
            `SELECT points FROM loyalty_points WHERE user_id = ?`, [userId]
        );

        if (!loyalty || loyalty.points < points) {
            return res.status(400).json({ success: false, message: "Insufficient loyalty points" });
        }

        const discount = points * REDEEM_RATE;

        return res.status(200).json({
            success: true,
            points_used: points,
            discount: discount.toFixed(2),
            message: `${points} points = ₹${discount} discount`
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { getLoyaltyPoints, earnPoints, redeemPoints };
