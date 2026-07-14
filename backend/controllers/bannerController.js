const db = require("../config/db");

// ─── Create Banner ────────────────────────────────────────────────────────────
const createBanner = async (req, res) => {
    try {
        const { title, image_url, link, position, sort_order, starts_at, ends_at } = req.body;

        // Convert empty strings to null for date fields
        const startsAt = starts_at && starts_at.trim() ? starts_at : null;
        const endsAt   = ends_at   && ends_at.trim()   ? ends_at   : null;

        await db.query(
            `INSERT INTO banners (title, image_url, link, position, sort_order, is_active, starts_at, ends_at)
             VALUES (?, ?, ?, ?, ?, true, ?, ?)`,
            [title, image_url, link || null, position || "hero", sort_order || 0, startsAt, endsAt]
        );

        return res.status(201).json({ success: true, message: "Banner created successfully" });

    } catch (error) {
        console.error("❌ createBanner Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get Active Banners ───────────────────────────────────────────────────────
const getActiveBanners = async (req, res) => {
    try {
        const { position } = req.query;

        let sql = `
            SELECT * FROM banners
            WHERE is_active = true
            AND (starts_at IS NULL OR starts_at <= NOW())
            AND (ends_at IS NULL OR ends_at >= NOW())
        `;
        let values = [];

        if (position) { sql += ` AND position = ?`; values.push(position); }

        sql += ` ORDER BY sort_order ASC`;

        const [banners] = await db.query(sql, values);

        return res.status(200).json({ success: true, data: banners });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Get All Banners (Admin) ──────────────────────────────────────────────────
const getAllBanners = async (req, res) => {
    try {
        const [banners] = await db.query(
            `SELECT * FROM banners ORDER BY sort_order ASC`
        );
        return res.status(200).json({ success: true, data: banners });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Update Banner ────────────────────────────────────────────────────────────
const updateBanner = async (req, res) => {
    try {
        const { id } = req.params;
        const { title, image_url, link, position, sort_order, is_active, starts_at, ends_at } = req.body;

        // Convert empty strings to null for date fields
        const startsAt = starts_at && starts_at.trim() ? starts_at : null;
        const endsAt   = ends_at   && ends_at.trim()   ? ends_at   : null;

        await db.query(
            `UPDATE banners
             SET title=?, image_url=?, link=?, position=?,
                 sort_order=?, is_active=?, starts_at=?, ends_at=?
             WHERE id=?`,
            [title, image_url, link || null, position, sort_order, is_active ?? true, startsAt, endsAt, id]
        );

        return res.status(200).json({ success: true, message: "Banner updated" });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Delete Banner ────────────────────────────────────────────────────────────
const deleteBanner = async (req, res) => {
    try {
        await db.query(`DELETE FROM banners WHERE id = ?`, [req.params.id]);
        return res.status(200).json({ success: true, message: "Banner deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { createBanner, getActiveBanners, getAllBanners, updateBanner, deleteBanner };
