const db = require("../config/db");

const cloudinary = require("../config/cloudinary");

const addProductImages = async (req, res) => {

    try {

        const { productId } = req.params;

        const [product] = await db.query(
            "SELECT id FROM products WHERE id = ? AND deleted_at IS NULL",
            [productId]
        );

        if (product.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Product not found"
            });

        }

        if (!req.files || req.files.length === 0) {

            return res.status(400).json({
                success: false,
                message: "Please upload at least one image"
            });

        }

        const values = req.files.map((file, index) => [

            productId,

            file.path,

            file.filename,

            index === 0,

            index + 1

        ]);

        await db.query(

            `
            INSERT INTO product_images
            (
                product_id,
                image_url,
                public_id,
                is_thumbnail,
                sort_order
            )
            VALUES ?
            `,

            [values]

        );

        return res.status(201).json({

            success: true,

            message: "Product images uploaded successfully",

            totalImages: req.files.length

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const getProductImages = async (req, res) => {

    try {

        const { productId } = req.params;

        const [images] = await db.query(
            `
            SELECT
                id,
                image_url,
                public_id,
                is_thumbnail,
                sort_order,
                created_at
            FROM product_images
            WHERE product_id = ?
            ORDER BY sort_order ASC
            `,
            [productId]
        );

        return res.status(200).json({

            success: true,

            totalImages: images.length,

            images

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const deleteProductImage = async (req, res) => {

    try {

        const { imageId } = req.params;

        const [images] = await db.query(
            `
            SELECT *
            FROM product_images
            WHERE id = ?
            `,
            [imageId]
        );

        if (images.length === 0) {

            return res.status(404).json({

                success: false,
                message: "Image not found"

            });

        }

        const image = images[0];

        // Cloudinary Delete
        if (image.public_id) {

            await cloudinary.uploader.destroy(image.public_id);

        }

        // Database Delete
        await db.query(
            "DELETE FROM product_images WHERE id = ?",
            [imageId]
        );

        // Agar thumbnail delete hua ho
        if (image.is_thumbnail) {

            const [nextImage] = await db.query(
                `
                SELECT id
                FROM product_images
                WHERE product_id = ?
                ORDER BY sort_order ASC
                LIMIT 1
                `,
                [image.product_id]
            );

            if (nextImage.length > 0) {

                await db.query(
                    `
                    UPDATE product_images
                    SET is_thumbnail = true
                    WHERE id = ?
                    `,
                    [nextImage[0].id]
                );

            }

        }

        return res.status(200).json({

            success: true,
            message: "Image deleted successfully"

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

const setThumbnail = async (req, res) => {

    try {

        const { productId } = req.params;
        const { imageId } = req.body;

        const [image] = await db.query(
            `
            SELECT id
            FROM product_images
            WHERE id = ?
            AND product_id = ?
            `,
            [imageId, productId]
        );

        if (image.length === 0) {

            return res.status(404).json({
                success: false,
                message: "Image not found"
            });

        }

        await db.query(
            `
            UPDATE product_images
            SET is_thumbnail = false
            WHERE product_id = ?
            `,
            [productId]
        );

        await db.query(
            `
            UPDATE product_images
            SET is_thumbnail = true
            WHERE id = ?
            `,
            [imageId]
        );

        return res.status(200).json({

            success: true,
            message: "Thumbnail updated successfully"

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};


const updateImageOrder = async (req, res) => {

    try {

        const { productId } = req.params;
        const { images } = req.body;

        if (!Array.isArray(images) || images.length === 0) {

            return res.status(400).json({

                success: false,
                message: "Images array is required"

            });

        }

        for (const image of images) {

            await db.query(

                `
                UPDATE product_images
                SET sort_order = ?
                WHERE id = ?
                AND product_id = ?
                `,

                [
                    image.sort_order,
                    image.id,
                    productId
                ]

            );

        }

        return res.status(200).json({

            success: true,
            message: "Image order updated successfully"

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,
            message: "Internal Server Error"

        });

    }

};

// ================= SAVE IMAGE URL (already uploaded to Cloudinary) =================
const saveImageUrl = async (req, res) => {
    try {
        const { productId } = req.params;
        const { image_url, public_id, is_thumbnail } = req.body;

        if (!image_url) {
            return res.status(400).json({ success: false, message: "image_url is required" });
        }

        const [product] = await db.query(
            "SELECT id FROM products WHERE id = ? AND deleted_at IS NULL",
            [productId]
        );

        if (product.length === 0) {
            return res.status(404).json({ success: false, message: "Product not found" });
        }

        // Get current image count for sort_order
        const [existing] = await db.query(
            "SELECT COUNT(*) as cnt FROM product_images WHERE product_id = ?",
            [productId]
        );
        const sortOrder = existing[0].cnt + 1;

        // If this is the first image or is_thumbnail flag is set, clear other thumbnails
        const setAsThumbnail = is_thumbnail || existing[0].cnt === 0;

        if (setAsThumbnail) {
            await db.query(
                "UPDATE product_images SET is_thumbnail = false WHERE product_id = ?",
                [productId]
            );
            // Also update product thumbnail
            await db.query(
                "UPDATE products SET thumbnail = ? WHERE id = ?",
                [image_url, productId]
            );
        }

        const [result] = await db.query(
            `INSERT INTO product_images (product_id, image_url, public_id, is_thumbnail, sort_order)
             VALUES (?, ?, ?, ?, ?)`,
            [productId, image_url, public_id || null, setAsThumbnail ? 1 : 0, sortOrder]
        );

        return res.status(201).json({
            success: true,
            message: "Image saved successfully",
            imageId: result.insertId
        });

    } catch (error) {
        console.log(error);
        return res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = {
    addProductImages,
    getProductImages,
    deleteProductImage,
    setThumbnail,
    updateImageOrder,
    saveImageUrl,
};