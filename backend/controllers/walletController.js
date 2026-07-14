const db = require("../config/db");

// ─── Get Wallet Balance ───────────────────────────────────────────────────────
const getWallet = async (req, res) => {
    try {
        const userId = req.user.id;

        // Create wallet if not exists
        await db.query(
            `INSERT IGNORE INTO wallet (user_id, balance) VALUES (?, 0)`,
            [userId]
        );

        const [[wallet]] = await db.query(
            `SELECT * FROM wallet WHERE user_id = ?`, [userId]
        );

        const [transactions] = await db.query(
            `SELECT * FROM wallet_transactions WHERE user_id = ?
             ORDER BY created_at DESC LIMIT 20`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            balance: wallet.balance,
            transactions
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Credit Wallet (Internal use / Admin) ────────────────────────────────────
const creditWallet = async (userId, amount, description, reference = null) => {
    const [[wallet]] = await db.query(
        `SELECT balance FROM wallet WHERE user_id = ?`, [userId]
    );

    const newBalance = (wallet?.balance || 0) + amount;

    await db.query(
        `INSERT INTO wallet (user_id, balance) VALUES (?, ?)
         ON DUPLICATE KEY UPDATE balance = balance + ?`,
        [userId, amount, amount]
    );

    await db.query(
        `INSERT INTO wallet_transactions (user_id, type, amount, description, reference, balance)
         VALUES (?, 'credit', ?, ?, ?, ?)`,
        [userId, amount, description, reference, newBalance]
    );
};

// ─── Debit Wallet ─────────────────────────────────────────────────────────────
const debitWallet = async (userId, amount, description, reference = null) => {
    const [[wallet]] = await db.query(
        `SELECT balance FROM wallet WHERE user_id = ?`, [userId]
    );

    if (!wallet || wallet.balance < amount) {
        throw new Error("Insufficient wallet balance");
    }

    const newBalance = wallet.balance - amount;

    await db.query(
        `UPDATE wallet SET balance = balance - ? WHERE user_id = ?`,
        [amount, userId]
    );

    await db.query(
        `INSERT INTO wallet_transactions (user_id, type, amount, description, reference, balance)
         VALUES (?, 'debit', ?, ?, ?, ?)`,
        [userId, amount, description, reference, newBalance]
    );
};

// ─── Get Wallet Transactions ──────────────────────────────────────────────────
const getTransactions = async (req, res) => {
    try {
        const userId = req.user.id;
        let { page = 1, limit = 20 } = req.query;
        page = parseInt(page); limit = parseInt(limit);
        const offset = (page - 1) * limit;

        const [transactions] = await db.query(
            `SELECT * FROM wallet_transactions WHERE user_id = ?
             ORDER BY created_at DESC LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        return res.status(200).json({ success: true, data: transactions });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { getWallet, creditWallet, debitWallet, getTransactions };
