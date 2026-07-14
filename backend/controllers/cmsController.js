const db = require("../config/db");
const slugify = require("slugify");

const createPage = async (req, res) => {
    try {
        const { title, content, meta_title, meta_desc } = req.body;
        const slug = slugify(title, { lower: true, strict: true });

        const [exist] = await db.query(`SELECT id FROM cms_pages WHERE slug = ?`, [slug]);
        if (exist.length > 0) {
            return res.status(409).json({ success: false, message: "Page already exists" });
        }

        await db.query(
            `INSERT INTO cms_pages (title, slug, content, meta_title, meta_desc)
             VALUES (?, ?, ?, ?, ?)`,
            [title, slug, content, meta_title || null, meta_desc || null]
        );

        return res.status(201).json({ success: true, message: "Page created", slug });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getPageBySlug = async (req, res) => {
    try {
        const [pages] = await db.query(
            `SELECT * FROM cms_pages WHERE slug = ? AND is_active = true`,
            [req.params.slug]
        );

        if (pages.length === 0) {
            return res.status(404).json({ success: false, message: "Page not found" });
        }

        return res.status(200).json({ success: true, data: pages[0] });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const getAllPages = async (req, res) => {
    try {
        const [pages] = await db.query(
            `SELECT id, title, slug, is_active, created_at FROM cms_pages ORDER BY created_at DESC`
        );
        return res.status(200).json({ success: true, data: pages });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const updatePage = async (req, res) => {
    try {
        const { title, content, meta_title, meta_desc, is_active } = req.body;
        const slug = slugify(title, { lower: true, strict: true });

        await db.query(
            `UPDATE cms_pages SET title=?, slug=?, content=?, meta_title=?, meta_desc=?, is_active=?
             WHERE id=?`,
            [title, slug, content, meta_title, meta_desc, is_active, req.params.id]
        );

        return res.status(200).json({ success: true, message: "Page updated" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

const deletePage = async (req, res) => {
    try {
        await db.query(`DELETE FROM cms_pages WHERE id = ?`, [req.params.id]);
        return res.status(200).json({ success: true, message: "Page deleted" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { createPage, getPageBySlug, getAllPages, updatePage, deletePage };
