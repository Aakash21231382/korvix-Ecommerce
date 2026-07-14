const db = require("../config/db");
const slugify = require("slugify");

const createBrand = async (req, res) => {

    try {

        const {
            name,
            logo,
            description,
            website,
            status
        } = req.body;

        if (!name) {

            return res.status(400).json({

                success: false,
                message: "Brand name is required"

            });

        }

        const slug = slugify(name, {

            lower: true,
            strict: true

        });

        const [existingBrand] = await db.query(

            "SELECT id FROM brands WHERE name = ?",

            [name]

        );

        if (existingBrand.length > 0) {

            return res.status(400).json({

                success: false,
                message: "Brand already exists"

            });

        }

        const [result] = await db.query(

            `
            INSERT INTO brands
            (
                name,
                slug,
                logo,
                description,
                website,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?)
            `,

            [

                name,

                slug,

                logo || null,

                description || null,

                website || null,

                status || "active"

            ]

        );

        return res.status(201).json({

            success: true,

            message: "Brand created successfully",

            brandId: result.insertId

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};


const getAllBrands = async (req, res) => {

    try {

        let {

            page = 1,

            limit = 10,

            search = "",

            status = "",

            sort = "latest"

        } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);

        const offset = (page - 1) * limit;

        let sql = `
            SELECT *
            FROM brands
            WHERE 1=1
        `;

        let countSql = `
            SELECT COUNT(*) AS total
            FROM brands
            WHERE 1=1
        `;

        const values = [];
        const countValues = [];

        if (search) {

            sql += ` AND name LIKE ?`;
            countSql += ` AND name LIKE ?`;

            values.push(`%${search}%`);
            countValues.push(`%${search}%`);

        }

        if (status) {

            sql += ` AND status = ?`;
            countSql += ` AND status = ?`;

            values.push(status);
            countValues.push(status);

        }

        switch (sort) {

            case "oldest":
                sql += ` ORDER BY id ASC`;
                break;

            case "a-z":
                sql += ` ORDER BY name ASC`;
                break;

            case "z-a":
                sql += ` ORDER BY name DESC`;
                break;

            default:
                sql += ` ORDER BY id DESC`;

        }

        sql += ` LIMIT ? OFFSET ?`;

        values.push(limit, offset);

        const [brands] = await db.query(sql, values);

        const [totalRows] = await db.query(countSql, countValues);

        return res.status(200).json({

            success: true,

            total: totalRows[0].total,

            currentPage: page,

            totalPages: Math.ceil(totalRows[0].total / limit),

            data: brands

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const getBrandById = async (req, res) => {

    try {

        const { id } = req.params;

        const [brand] = await db.query(

            `
            SELECT *
            FROM brands
            WHERE id = ?
            `,

            [id]

        );

        if (brand.length === 0) {

            return res.status(404).json({

                success: false,
                message: "Brand not found"

            });

        }

        return res.status(200).json({

            success: true,
            data: brand[0]

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

const updateBrand = async (req, res) => {

    try {

        const { id } = req.params;

        const {

            name,

            logo,

            description,

            website,

            status

        } = req.body;

        const [brand] = await db.query(

            `
            SELECT *
            FROM brands
            WHERE id = ?
            `,

            [id]

        );

        if (brand.length === 0) {

            return res.status(404).json({

                success: false,

                message: "Brand not found"

            });

        }

        if (name) {

            const [existingBrand] = await db.query(

                `
                SELECT id
                FROM brands
                WHERE name = ?
                AND id != ?
                `,

                [name, id]

            );

            if (existingBrand.length > 0) {

                return res.status(400).json({

                    success: false,

                    message: "Brand name already exists"

                });

            }

        }

        const slug = name
            ? slugify(name, {

                lower: true,

                strict: true

            })
            : brand[0].slug;

        await db.query(

            `
            UPDATE brands
            SET

                name = ?,

                slug = ?,

                logo = ?,

                description = ?,

                website = ?,

                status = ?

            WHERE id = ?
            `,

            [

                name || brand[0].name,

                slug,

                logo ?? brand[0].logo,

                description ?? brand[0].description,

                website ?? brand[0].website,

                status || brand[0].status,

                id

            ]

        );

        return res.status(200).json({

            success: true,

            message: "Brand updated successfully"

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const deleteBrand = async (req, res) => {

    try {

        const { id } = req.params;

        const [brand] = await db.query(

            `
            SELECT *
            FROM brands
            WHERE id = ?
            `,

            [id]

        );

        if (brand.length === 0) {

            return res.status(404).json({

                success: false,

                message: "Brand not found"

            });

        }

        await db.query(

            `
            UPDATE brands
            SET status = 'inactive'
            WHERE id = ?
            `,

            [id]

        );

        return res.status(200).json({

            success: true,

            message: "Brand deleted successfully"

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

    createBrand,
    getAllBrands,
    getBrandById,
    updateBrand,
    deleteBrand

};