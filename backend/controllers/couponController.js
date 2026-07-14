const db = require("../config/db");

// ─── Create Coupon (Admin) ────────────────────────────────────────────────────

const createCoupon = async (req, res) => {

    try {

        const {
            code,
            discount_type,   // "flat" | "percent"
            discount_value,
            min_order_amount = 0,
            max_discount = null,
            usage_limit = null,
            expires_at = null
        } = req.body;

        // Uppercase code
        const couponCode = code.trim().toUpperCase();

        // Duplicate check
        const [exist] = await db.query(
            `SELECT id FROM coupons WHERE code = ?`,
            [couponCode]
        );

        if (exist.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Coupon code already exists"
            });
        }

        await db.query(
            `INSERT INTO coupons
             (code, discount_type, discount_value, min_order_amount,
              max_discount, usage_limit, expires_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                couponCode,
                discount_type,
                discount_value,
                min_order_amount,
                max_discount,
                usage_limit,
                expires_at
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Coupon created successfully"
        });

    } catch (error) {

        console.error("❌ createCoupon Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Apply Coupon ─────────────────────────────────────────────────────────────

const applyCoupon = async (req, res) => {

    try {

        const userId = req.user.id;
        const { code, order_amount } = req.body;

        const couponCode = code.trim().toUpperCase();

        // Get coupon
        const [coupons] = await db.query(
            `SELECT * FROM coupons WHERE code = ? AND is_active = true`,
            [couponCode]
        );

        if (coupons.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Invalid or inactive coupon"
            });
        }

        const coupon = coupons[0];

        // Expiry check
        if (coupon.expires_at && new Date() > new Date(coupon.expires_at)) {
            return res.status(400).json({
                success: false,
                message: "Coupon has expired"
            });
        }

        // Usage limit check
        if (coupon.usage_limit !== null && coupon.used_count >= coupon.usage_limit) {
            return res.status(400).json({
                success: false,
                message: "Coupon usage limit reached"
            });
        }

        // Min order amount check
        if (order_amount < coupon.min_order_amount) {
            return res.status(400).json({
                success: false,
                message: `Minimum order amount is ₹${coupon.min_order_amount}`
            });
        }

        // User already used this coupon?
        const [userUsage] = await db.query(
            `SELECT id FROM coupon_usage
             WHERE coupon_id = ? AND user_id = ?`,
            [coupon.id, userId]
        );

        if (userUsage.length > 0) {
            return res.status(400).json({
                success: false,
                message: "You have already used this coupon"
            });
        }

        // Calculate discount
        let discount = 0;

        if (coupon.discount_type === "percent") {

            discount = (order_amount * coupon.discount_value) / 100;

            if (coupon.max_discount) {
                discount = Math.min(discount, coupon.max_discount);
            }

        } else {
            discount = coupon.discount_value;
        }

        discount = Math.min(discount, order_amount);

        const final_amount = order_amount - discount;

        return res.status(200).json({
            success: true,
            message: "Coupon applied successfully",
            data: {
                coupon_id: coupon.id,
                code: coupon.code,
                discount_type: coupon.discount_type,
                discount_value: coupon.discount_value,
                discount,
                order_amount,
                final_amount
            }
        });

    } catch (error) {

        console.error("❌ applyCoupon Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Get All Coupons (Admin) ──────────────────────────────────────────────────

const getAllCoupons = async (req, res) => {

    try {

        const [coupons] = await db.query(
            `SELECT * FROM coupons ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            count: coupons.length,
            data: coupons
        });

    } catch (error) {

        console.error("❌ getAllCoupons Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Update Coupon (Admin) ────────────────────────────────────────────────────

const updateCoupon = async (req, res) => {

    try {

        const { id } = req.params;

        const [coupons] = await db.query(
            `SELECT id FROM coupons WHERE id = ?`,
            [id]
        );

        if (coupons.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        const {
            discount_type,
            discount_value,
            min_order_amount,
            max_discount,
            usage_limit,
            expires_at,
            is_active
        } = req.body;

        await db.query(
            `UPDATE coupons
             SET discount_type=?, discount_value=?, min_order_amount=?,
                 max_discount=?, usage_limit=?, expires_at=?, is_active=?
             WHERE id=?`,
            [
                discount_type, discount_value, min_order_amount,
                max_discount, usage_limit, expires_at, is_active, id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Coupon updated successfully"
        });

    } catch (error) {

        console.error("❌ updateCoupon Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


// ─── Delete Coupon (Admin) ────────────────────────────────────────────────────

const deleteCoupon = async (req, res) => {

    try {

        const { id } = req.params;

        const [coupons] = await db.query(
            `SELECT id FROM coupons WHERE id = ?`,
            [id]
        );

        if (coupons.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Coupon not found"
            });
        }

        await db.query(`DELETE FROM coupons WHERE id = ?`, [id]);

        return res.status(200).json({
            success: true,
            message: "Coupon deleted successfully"
        });

    } catch (error) {

        console.error("❌ deleteCoupon Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


module.exports = {
    createCoupon,
    applyCoupon,
    getAllCoupons,
    updateCoupon,
    deleteCoupon
};
