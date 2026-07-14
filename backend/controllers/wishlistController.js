const db = require("../config/db");

const addToWishlist = async (req, res) => {

    try {

        const userId = req.user.id;
        const { product_id } = req.body;

        // Check Product Exists

        const [products] = await db.query(

            `
            SELECT id
            FROM products
            WHERE id = ?
            `,

            [product_id]

        );

        if (products.length === 0) {

            return res.status(404).json({

                success: false,
                message: "Product not found"

            });

        }

        // Check Wishlist

        const [wishlist] = await db.query(

            `
            SELECT *
            FROM wishlist
            WHERE user_id = ?
            AND product_id = ?
            `,

            [
                userId,
                product_id
            ]

        );

        if (wishlist.length > 0) {

            if (wishlist[0].is_deleted == 1) {

                await db.query(

                    `
                    UPDATE wishlist
                    SET is_deleted = 0
                    WHERE id = ?
                    `,

                    [wishlist[0].id]

                );

                return res.status(200).json({

                    success: true,
                    message: "Product added to wishlist successfully"

                });

            }

            return res.status(400).json({

                success: false,
                message: "Product already exists in wishlist"

            });

        }

        await db.query(

            `
            INSERT INTO wishlist
            (
                user_id,
                product_id
            )
            VALUES
            (
                ?,
                ?
            )
            `,

            [
                userId,
                product_id
            ]

        );

        return res.status(201).json({

            success: true,
            message: "Product added to wishlist successfully"

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

const getWishlist = async (req, res) => {

    try {

        const userId = req.user.id;

        const [wishlist] = await db.query(

            `
            SELECT

                wishlist.id,
                wishlist.product_id,

                products.name,
                products.slug,
                products.mrp,
                products.selling_price,

                brands.name AS brand_name,

                categories.name AS category_name,

                COALESCE(
                    (
                        SELECT image
                        FROM product_images
                        WHERE product_images.product_id = products.id
                        AND is_thumbnail = 1
                        LIMIT 1
                    ),
                    products.thumbnail
                ) AS thumbnail

            FROM wishlist

            INNER JOIN products
                ON wishlist.product_id = products.id

            LEFT JOIN brands
                ON products.brand_id = brands.id

            LEFT JOIN categories
                ON products.category_id = categories.id

            WHERE wishlist.user_id = ?
            AND wishlist.is_deleted = 0

            ORDER BY wishlist.created_at DESC

            `,

            [userId]

        );

        return res.status(200).json({

            success: true,
            count: wishlist.length,
            data: wishlist

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

const removeFromWishlist = async (req, res) => {

    try {

        const userId = req.user.id;

        const { productId } = req.params;

        // Check Wishlist Item

        const [wishlist] = await db.query(

            `
            SELECT id
            FROM wishlist
            WHERE user_id = ?
            AND product_id = ?
            AND is_deleted = 0
            `,

            [
                userId,
                productId
            ]

        );

        if (wishlist.length === 0) {

            return res.status(404).json({

                success: false,
                message: "Wishlist item not found"

            });

        }

        // Soft Delete

        await db.query(

            `
            UPDATE wishlist
            SET is_deleted = 1
            WHERE user_id = ?
            AND product_id = ?
            `,

            [
                userId,
                productId
            ]

        );

        return res.status(200).json({

            success: true,
            message: "Product removed from wishlist successfully"

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

const clearWishlist = async (req, res) => {

    try {

        const userId = req.user.id;

        const [wishlist] = await db.query(

            `
            SELECT id
            FROM wishlist
            WHERE user_id = ?
            AND is_deleted = 0
            `,

            [userId]

        );

        if (wishlist.length === 0) {

            return res.status(404).json({

                success: false,
                message: "Wishlist is already empty"

            });

        }

        await db.query(

            `
            UPDATE wishlist
            SET is_deleted = 1
            WHERE user_id = ?
            `,

            [userId]

        );

        return res.status(200).json({

            success: true,
            message: "Wishlist cleared successfully"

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

    addToWishlist,
    getWishlist,
    removeFromWishlist,
    clearWishlist

};