const db = require("../config/db");

// ─── Main Search ──────────────────────────────────────────────────────────────
const search = async (req, res) => {
    try {
        let {
            q = "",
            page = 1,
            limit = 20,
            category_id,
            brand_id,
            minPrice,
            maxPrice,
            rating,
            sort = "relevance",
            in_stock
        } = req.query;

        if (!q.trim()) {
            return res.status(400).json({ success: false, message: "Search query required" });
        }

        page = parseInt(page);
        limit = parseInt(limit);
        const offset = (page - 1) * limit;
        const keyword = `%${q}%`;

        // Save search history
        if (req.user) {
            await db.query(
                `INSERT INTO search_history (user_id, query) VALUES (?, ?)`,
                [req.user.id, q]
            ).catch(() => {});
        }

        let sql = `
            SELECT
                p.id, p.name, p.slug, p.selling_price, p.mrp,
                p.discount, p.thumbnail, p.avg_rating, p.review_count,
                p.stock, p.is_featured, p.is_trending,
                c.name AS category_name,
                b.name AS brand_name
            FROM products p
            LEFT JOIN categories c ON p.category_id = c.id
            LEFT JOIN brands b ON p.brand_id = b.id
            WHERE p.deleted_at IS NULL
            AND p.status = 'active'
            AND (
                p.name LIKE ? OR
                p.description LIKE ? OR
                p.keywords LIKE ? OR
                b.name LIKE ? OR
                c.name LIKE ?
            )
        `;

        let values = [keyword, keyword, keyword, keyword, keyword];

        if (category_id) { sql += ` AND p.category_id = ?`; values.push(category_id); }
        if (brand_id) { sql += ` AND p.brand_id = ?`; values.push(brand_id); }
        if (minPrice) { sql += ` AND p.selling_price >= ?`; values.push(minPrice); }
        if (maxPrice) { sql += ` AND p.selling_price <= ?`; values.push(maxPrice); }
        if (rating) { sql += ` AND p.avg_rating >= ?`; values.push(rating); }
        if (in_stock === "true") { sql += ` AND p.stock > 0`; }

        // Sorting
        const sortMap = {
            relevance: `p.is_featured DESC, p.avg_rating DESC`,
            price_asc: `p.selling_price ASC`,
            price_desc: `p.selling_price DESC`,
            rating: `p.avg_rating DESC`,
            newest: `p.created_at DESC`,
            popularity: `p.review_count DESC`
        };

        sql += ` ORDER BY ${sortMap[sort] || sortMap.relevance}`;

        // Count query
        const countSql = sql.replace(
            /SELECT[\s\S]*?FROM/,
            "SELECT COUNT(*) AS total FROM"
        ).replace(/ORDER BY[\s\S]*$/, "");

        sql += ` LIMIT ? OFFSET ?`;
        values.push(limit, offset);

        const [products] = await db.query(sql, values);
        const [[count]] = await db.query(countSql, values.slice(0, -2));

        return res.status(200).json({
            success: true,
            query: q,
            total: count.total,
            currentPage: page,
            totalPages: Math.ceil(count.total / limit),
            data: products
        });

    } catch (error) {
        console.error("❌ search Error:", error.message);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Search Suggestions (Autocomplete) ───────────────────────────────────────
const getSuggestions = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || q.length < 2) {
            return res.status(200).json({ success: true, data: [] });
        }

        const keyword = `${q}%`;

        const [products] = await db.query(
            `SELECT name FROM products
             WHERE name LIKE ? AND deleted_at IS NULL AND status = 'active'
             LIMIT 5`,
            [keyword]
        );

        const [categories] = await db.query(
            `SELECT name FROM categories WHERE name LIKE ? AND status = 'active' LIMIT 3`,
            [keyword]
        );

        const [brands] = await db.query(
            `SELECT name FROM brands WHERE name LIKE ? AND is_active = true LIMIT 3`,
            [keyword]
        );

        return res.status(200).json({
            success: true,
            data: {
                products: products.map(p => p.name),
                categories: categories.map(c => c.name),
                brands: brands.map(b => b.name)
            }
        });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Search History ───────────────────────────────────────────────────────────
const getSearchHistory = async (req, res) => {
    try {
        const userId = req.user.id;

        const [history] = await db.query(
            `SELECT DISTINCT query, MAX(created_at) AS searched_at
             FROM search_history
             WHERE user_id = ?
             GROUP BY query
             ORDER BY searched_at DESC
             LIMIT 10`,
            [userId]
        );

        return res.status(200).json({ success: true, data: history });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Clear Search History ─────────────────────────────────────────────────────
const clearSearchHistory = async (req, res) => {
    try {
        await db.query(
            `DELETE FROM search_history WHERE user_id = ?`,
            [req.user.id]
        );
        return res.status(200).json({ success: true, message: "Search history cleared" });
    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

// ─── Trending Searches ────────────────────────────────────────────────────────
const getTrendingSearches = async (req, res) => {
    try {
        const [trending] = await db.query(
            `SELECT query, COUNT(*) AS count
             FROM search_history
             WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
             GROUP BY query
             ORDER BY count DESC
             LIMIT 10`
        );

        return res.status(200).json({ success: true, data: trending });

    } catch (error) {
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = {
    search,
    getSuggestions,
    getSearchHistory,
    clearSearchHistory,
    getTrendingSearches
};
