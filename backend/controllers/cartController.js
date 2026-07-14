const db = require("../config/db");

// ─── Add To Cart ──────────────────────────────────────────────────────────────

const addToCart = async (req, res) => {

    try {

        const userId = req.user.id;
        const { product_id, quantity = 1 } = req.body;

        // Product exists & active?
        const [products] = await db.query(
            `SELECT id, name, selling_price, stock, status
             FROM products
             WHERE id = ? AND deleted_at IS NULL`,
            [product_id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const product = products[0];

        if (product.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Product is not available"
            });
        }

        if (product.stock < quantity) {
            return res.status(400).json({
                success: false,
                message: `Only ${product.stock} items available in stock`
            });
        }

        // Already in cart?
        const [existing] = await db.query(
            `SELECT id, quantity FROM cart
             WHERE user_id = ? AND product_id = ?`,
            [userId, product_id]
        );

        if (existing.length > 0) {

            const newQty = existing[0].quantity + quantity;

            if (newQty > product.stock) {
                return res.status(400).json({
                    success: false,
                    message: `Only ${product.stock} items available in stock`
                });
            }

            await db.query(
                `UPDATE cart SET quantity = ? WHERE id = ?`,
                [newQty, existing[0].id]
            );

            return res.status(200).json({
                success: true,
                message: "Cart updated successfully"
            });

        }

        // Insert new cart item
        const [result] = await db.query(
            `INSERT INTO cart (user_id, product_id, quantity)
             VALUES (?, ?, ?)`,
            [userId, product_id, quantity]
        );

        return res.status(201).json({
            success: true,
            message: "Product added to cart successfully",
            cart_id: result.insertId
        });

    } catch (error) {

        console.error("❌ addToCart Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Get Cart ─────────────────────────────────────────────────────────────────

const getCart = async (req, res) => {

    try {

        const userId = req.user.id;

        const [items] = await db.query(
            `SELECT
                c.id AS cart_id,
                c.quantity,
                p.id AS product_id,
                p.name,
                p.slug,
                p.selling_price,
                p.mrp,
                p.stock,
                p.thumbnail,
                (c.quantity * p.selling_price) AS subtotal
             FROM cart c
             INNER JOIN products p ON c.product_id = p.id
             WHERE c.user_id = ? AND p.deleted_at IS NULL
             ORDER BY c.created_at DESC`,
            [userId]
        );

        const total = items.reduce((sum, item) => sum + Number(item.subtotal), 0);

        return res.status(200).json({
            success: true,
            count: items.length,
            total,
            data: items
        });

    } catch (error) {

        console.error("❌ getCart Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Update Cart Item ─────────────────────────────────────────────────────────

const updateCartItem = async (req, res) => {

    try {

        const userId = req.user.id;
        const { cartId } = req.params;
        const { quantity } = req.body;

        const [items] = await db.query(
            `SELECT c.id, c.product_id, p.stock
             FROM cart c
             INNER JOIN products p ON c.product_id = p.id
             WHERE c.id = ? AND c.user_id = ?`,
            [cartId, userId]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        if (quantity > items[0].stock) {
            return res.status(400).json({
                success: false,
                message: `Only ${items[0].stock} items available in stock`
            });
        }

        await db.query(
            `UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?`,
            [quantity, cartId, userId]
        );

        return res.status(200).json({
            success: true,
            message: "Cart updated successfully"
        });

    } catch (error) {

        console.error("❌ updateCartItem Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Remove From Cart ─────────────────────────────────────────────────────────

const removeFromCart = async (req, res) => {

    try {

        const userId = req.user.id;
        const { cartId } = req.params;

        const [items] = await db.query(
            `SELECT id FROM cart WHERE id = ? AND user_id = ?`,
            [cartId, userId]
        );

        if (items.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found"
            });
        }

        await db.query(
            `DELETE FROM cart WHERE id = ? AND user_id = ?`,
            [cartId, userId]
        );

        return res.status(200).json({
            success: true,
            message: "Item removed from cart"
        });

    } catch (error) {

        console.error("❌ removeFromCart Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Clear Cart ───────────────────────────────────────────────────────────────

const clearCart = async (req, res) => {

    try {

        const userId = req.user.id;

        await db.query(
            `DELETE FROM cart WHERE user_id = ?`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully"
        });

    } catch (error) {

        console.error("❌ clearCart Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


module.exports = {
    addToCart,
    getCart,
    updateCartItem,
    removeFromCart,
    clearCart
};
