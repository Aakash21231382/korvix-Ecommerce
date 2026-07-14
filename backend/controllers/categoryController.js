const db = require("../config/db");
const slugify = require("slugify");

const createCategory = async (req, res) => {

    try {

        const {
            name,
            description,
            parent_id,
            status,
            is_featured,
            sort_order,
            meta_title,
            meta_description
        } = req.body;

        const slug = slugify(name, {
            lower: true,
            strict: true,
            trim: true
        });

        // Duplicate Category Check
        const [exist] = await db.query(
            "SELECT id FROM categories WHERE slug = ?",
            [slug]
        );

        if (exist.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        // Parent Category Check
        if (parent_id) {

            const [parent] = await db.query(
                "SELECT id FROM categories WHERE id = ?",
                [parent_id]
            );

            if (parent.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Parent category not found"
                });
            }

        }

        const [result] = await db.query(

            `INSERT INTO categories
            (
                name,
                slug,
                description,
                parent_id,
                status,
                is_featured,
                sort_order,
                meta_title,
                meta_description
            )
            VALUES (?,?,?,?,?,?,?,?,?)`,

            [
                name,
                slug,
                description || null,
                parent_id || null,
                status || "active",
                is_featured || false,
                sort_order || 0,
                meta_title || null,
                meta_description || null
            ]

        );

        return res.status(201).json({

            success: true,

            message: "Category created successfully",

            data: {

                id: result.insertId,

                name,

                slug

            }

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};


const getAllCategories = async (req, res) => {

    try {

        let {

            page = 1,
            limit = 10,
            search = "",
            status,
            sort = "DESC"

        } = req.query;

        page = Number(page);
        limit = Number(limit);

        const offset = (page - 1) * limit;

        let sql =
            `SELECT *
             FROM categories
             WHERE 1=1`;

        let values = [];

        if (search) {

            sql += ` AND name LIKE ?`;

            values.push(`%${search}%`);

        }

        if (status) {

            sql += ` AND status=?`;

            values.push(status);

        }

        sql += ` ORDER BY id ${sort}`;

        sql += ` LIMIT ? OFFSET ?`;

        values.push(limit, offset);

        const [categories] = await db.query(sql, values);

        // Count

        let countSql =
            `SELECT COUNT(*) AS total
             FROM categories
             WHERE 1=1`;

        let countValues = [];

        if (search) {

            countSql += ` AND name LIKE ?`;

            countValues.push(`%${search}%`);

        }

        if (status) {

            countSql += ` AND status=?`;

            countValues.push(status);

        }

        const [[count]] = await db.query(
            countSql,
            countValues
        );

        return res.status(200).json({

            success: true,

            total: count.total,

            currentPage: page,

            totalPages: Math.ceil(count.total / limit),

            data: categories

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const getCategoryById = async (req, res) => {

    try {

        const { id } = req.params;

        const [category] = await db.query(
            `SELECT *
             FROM categories
             WHERE id = ?`,
            [id]
        );

        if (category.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Category not found"
            });

        }

        return res.status(200).json({

            success: true,

            data: category[0]

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};



const updateCategory = async (req, res) => {

    try {

        const { id } = req.params;

        const {
            name,
            description,
            parent_id,
            status,
            is_featured,
            sort_order,
            meta_title,
            meta_description
        } = req.body;

        const [category] = await db.query(
            "SELECT * FROM categories WHERE id=?",
            [id]
        );

        if (category.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const slug = slugify(name, {
            lower: true,
            strict: true
        });

        const [exist] = await db.query(
            "SELECT id FROM categories WHERE slug=? AND id<>?",
            [slug, id]
        );

        if (exist.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Category already exists"
            });
        }

        if (parent_id) {

            const [parent] = await db.query(
                "SELECT id FROM categories WHERE id=?",
                [parent_id]
            );

            if (parent.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Parent category not found"
                });
            }

        }

        await db.query(
            `UPDATE categories
             SET
             name=?,
             slug=?,
             description=?,
             parent_id=?,
             status=?,
             is_featured=?,
             sort_order=?,
             meta_title=?,
             meta_description=?
             WHERE id=?`,
            [
                name,
                slug,
                description || null,
                parent_id || null,
                status || "active",
                is_featured || false,
                sort_order || 0,
                meta_title || null,
                meta_description || null,
                id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Category updated successfully"
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

const deleteCategory = async (req, res) => {

    try {

        const { id } = req.params;

        const [category] = await db.query(
            "SELECT id FROM categories WHERE id=? AND deleted_at IS NULL",
            [id]
        );

        if (category.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        await db.query(
            `UPDATE categories
             SET deleted_at = NOW()
             WHERE id = ?`,
            [id]
        );

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully"
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory,

 
};