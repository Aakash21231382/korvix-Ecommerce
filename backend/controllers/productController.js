const db = require("../config/db");
const generateSlug = require("../utils/generateSlug");
const { notifyAdmins } = require("./notificationController");

const createProduct = async (req, res) => {

    try {

        const {
            name,
            short_description,
            description,
            category_id,
            brand,
            sku,
            barcode,
            mrp,
            selling_price,
            discount,
            stock,
            min_stock,
            thumbnail,
            weight,
            length,
            width,
            height,
            color,
            size,
            material,
            warranty,
            return_policy,
            meta_title,
            meta_description,
            keywords,
            is_featured,
            is_trending,
            is_new_arrival,
            status,
            seller_id = null
        } = req.body;

        // If logged-in user is a seller, use their own ID regardless of body
        const resolvedSellerId = req.user?.role === 'seller' ? req.user.id : (seller_id || null);

        const slug = generateSlug(name);

        const [category] = await db.query(
            "SELECT id FROM categories WHERE id=? AND deleted_at IS NULL",
            [category_id]
        );

        if (category.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found"
            });
        }

        const [skuCheck] = await db.query(
            "SELECT id FROM products WHERE sku=?",
            [sku]
        );

        if (sku && skuCheck.length > 0) {
            return res.status(409).json({
                success: false,
                message: "SKU already exists"
            });
        }

        const [result] = await db.query(
            `INSERT INTO products
            (
                seller_id,
                name,
                slug,
                short_description,
                description,
                category_id,
                brand,
                sku,
                barcode,
                mrp,
                selling_price,
                discount,
                stock,
                min_stock,
                thumbnail,
                weight,
                length,
                width,
                height,
                color,
                size,
                material,
                warranty,
                return_policy,
                meta_title,
                meta_description,
                keywords,
                is_featured,
                is_trending,
                is_new_arrival,
                status
            )
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
            [
                resolvedSellerId,
                name,
                slug,
                short_description,
                description,
                category_id,
                brand,
                sku,
                barcode,
                mrp,
                selling_price,
                discount || 0,
                stock || 0,
                min_stock || 5,
                thumbnail,
                weight,
                length,
                width,
                height,
                color,
                size,
                material,
                warranty,
                return_policy || '7_days_replacement',
                meta_title,
                meta_description,
                keywords,
                is_featured || false,
                is_trending || false,
                is_new_arrival || false,
                status || "active"
            ]
        );

        const productId = result.insertId;

        // ─── Notify admins about new product ─────────────────────────────
        const sellerName = req.user?.name || `Seller #${resolvedSellerId}`;
        await notifyAdmins(
            `🆕 New Product Added`,
            `${sellerName} added a new product: "${name}" (SKU: ${sku}). Price: ₹${selling_price}.`,
            'system',
            { product_id: productId }
        );

        return res.status(201).json({
            success: true,
            message: "Product created successfully",
            productId
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

const getAllProducts = async (req, res) => {

    try {

        let {
            page = 1,
            limit = 10,
            search = "",
            category_id,
            brand,
            minPrice,
            maxPrice,
            featured,
            trending,
            newArrival,
            status,
            seller_id,
            sort = "latest"
        } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);

        const offset = (page - 1) * limit;

        let query = `
            SELECT
                p.*,
                c.name AS category_name
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            WHERE p.deleted_at IS NULL
        `;

        let countQuery = `
            SELECT COUNT(*) AS total
            FROM products
            WHERE deleted_at IS NULL
        `;

        let values = [];
        let countValues = [];

        // Search
        if (search) {

            query += `
                AND (
                    p.name LIKE ?
                    OR p.brand LIKE ?
                    OR p.sku LIKE ?
                )
            `;

            countQuery += `
                AND (
                    name LIKE ?
                    OR brand LIKE ?
                    OR sku LIKE ?
                )
            `;

            const keyword = `%${search}%`;

            values.push(keyword, keyword, keyword);
            countValues.push(keyword, keyword, keyword);

        }

        // Category Filter
        if (category_id) {

            query += ` AND p.category_id = ? `;
            countQuery += ` AND category_id = ? `;

            values.push(category_id);
            countValues.push(category_id);

        }

        // Brand Filter
        if (brand) {

            query += ` AND p.brand = ? `;
            countQuery += ` AND brand = ? `;

            values.push(brand);
            countValues.push(brand);

        }

        // Seller Filter
        if (seller_id) {

            query += ` AND p.seller_id = ? `;
            countQuery += ` AND seller_id = ? `;

            values.push(seller_id);
            countValues.push(seller_id);

        }

        // Min Price
        if (minPrice) {

            query += ` AND p.selling_price >= ? `;
            countQuery += ` AND selling_price >= ? `;

            values.push(minPrice);
            countValues.push(minPrice);

        }

        // Max Price
        if (maxPrice) {

            query += ` AND p.selling_price <= ? `;
            countQuery += ` AND selling_price <= ? `;

            values.push(maxPrice);
            countValues.push(maxPrice);

        }

        // Featured
        if (featured === "true") {

            query += ` AND p.is_featured = true `;
            countQuery += ` AND is_featured = true `;

        }

        // Trending
        if (trending === "true") {

            query += ` AND p.is_trending = true `;
            countQuery += ` AND is_trending = true `;

        }

        // New Arrival
        if (newArrival === "true") {

            query += ` AND p.is_new_arrival = true `;
            countQuery += ` AND is_new_arrival = true `;

        }

        // Status
        if (status) {

            query += ` AND p.status = ? `;
            countQuery += ` AND status = ? `;

            values.push(status);
            countValues.push(status);

        }

        // Sorting
        switch (sort) {

            case "price_asc":
                query += ` ORDER BY p.selling_price ASC `;
                break;

            case "price_desc":
                query += ` ORDER BY p.selling_price DESC `;
                break;

            case "name_asc":
                query += ` ORDER BY p.name ASC `;
                break;

            case "name_desc":
                query += ` ORDER BY p.name DESC `;
                break;

            case "oldest":
                query += ` ORDER BY p.created_at ASC `;
                break;

            default:
                query += ` ORDER BY p.created_at DESC `;
                break;

        }

        query += ` LIMIT ? OFFSET ? `;

        values.push(limit, offset);

        const [products] = await db.query(query, values);

        const [totalResult] = await db.query(countQuery, countValues);

        const totalProducts = totalResult[0].total;

        return res.status(200).json({

            success: true,

            totalProducts,

            currentPage: page,

            totalPages: Math.ceil(totalProducts / limit),

            products

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const getProductById = async (req, res) => {

    try {

        const { id } = req.params;

        const [products] = await db.query(
            `
            SELECT
                p.*,
                c.name AS category_name,
                c.slug AS category_slug
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            WHERE
                p.id = ?
                AND p.deleted_at IS NULL
            `,
            [id]
        );

        if (products.length === 0) {

            return res.status(404).json({

                success: false,
                message: "Product not found"

            });

        }

        const product = products[0];

        const [images] = await db.query(
            `
            SELECT
                id,
                image_url,
                public_id,
                is_thumbnail,
                sort_order
            FROM product_images
            WHERE product_id = ?
            ORDER BY sort_order ASC
            `,
            [id]
        );

        product.gallery = images;

        return res.status(200).json({

            success: true,
            product

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

const updateProduct = async (req, res) => {

    try {

        const { id } = req.params;

        const [product] = await db.query(
            "SELECT id FROM products WHERE id = ? AND deleted_at IS NULL",
            [id]
        );

        if (product.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Product not found"
            });

        }

        const {
            name,
            short_description,
            description,
            category_id,
            brand,
            sku,
            barcode,
            mrp,
            selling_price,
            discount,
            stock,
            min_stock,
            thumbnail,
            weight,
            length,
            width,
            height,
            color,
            size,
            material,
            warranty,
            return_policy,
            meta_title,
            meta_description,
            keywords,
            is_featured,
            is_trending,
            is_new_arrival,
            status,
            seller_id = undefined
        } = req.body;

        // If logged-in user is a seller, always use their own ID
        const resolvedSellerId = req.user?.role === 'seller' ? req.user.id : (seller_id || null);

        const slug = generateSlug(name);

        await db.query(
            `
            UPDATE products
            SET
                seller_id = COALESCE(?, seller_id),
                name = ?,
                slug = ?,
                short_description = ?,
                description = ?,
                category_id = ?,
                brand = ?,
                sku = ?,
                barcode = ?,
                mrp = ?,
                selling_price = ?,
                discount = ?,
                stock = ?,
                min_stock = ?,
                thumbnail = ?,
                weight = ?,
                length = ?,
                width = ?,
                height = ?,
                color = ?,
                size = ?,
                material = ?,
                warranty = ?,
                return_policy = ?,
                meta_title = ?,
                meta_description = ?,
                keywords = ?,
                is_featured = ?,
                is_trending = ?,
                is_new_arrival = ?,
                status = ?
            WHERE id = ?
            `,
            [
                resolvedSellerId,
                name,
                slug,
                short_description,
                description,
                category_id,
                brand,
                sku,
                barcode,
                mrp,
                selling_price,
                discount,
                stock,
                min_stock,
                thumbnail,
                weight,
                length,
                width,
                height,
                color,
                size,
                material,
                warranty,
                return_policy || '7_days_replacement',
                meta_title,
                meta_description,
                keywords,
                is_featured,
                is_trending,
                is_new_arrival,
                status,
                id
            ]
        );

        return res.status(200).json({

            success: true,
            message: "Product updated successfully"

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

const deleteProduct = async (req, res) => {

    try {

        const { id } = req.params;

        const [product] = await db.query(
            "SELECT id FROM products WHERE id = ? AND deleted_at IS NULL",
            [id]
        );

        if (product.length === 0) {

            return res.status(404).json({

                success: false,
                message: "Product not found"

            });

        }

        await db.query(
            `
            UPDATE products
            SET deleted_at = NOW()
            WHERE id = ?
            `,
            [id]
        );

        return res.status(200).json({

            success: true,
            message: "Product deleted successfully"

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
    createProduct,
    getAllProducts,
    getProductById,
    updateProduct,
    deleteProduct

};