const { body, validationResult } = require("express-validator");

const createCouponValidation = [

    body("code")
        .trim()
        .notEmpty().withMessage("Coupon code is required")
        .isLength({ min: 3, max: 20 }).withMessage("Code must be 3-20 characters"),

    body("discount_type")
        .notEmpty().withMessage("Discount type is required")
        .isIn(["flat", "percent"]).withMessage("Discount type must be flat or percent"),

    body("discount_value")
        .notEmpty().withMessage("Discount value is required")
        .isFloat({ min: 1 }).withMessage("Discount value must be greater than 0"),

    body("min_order_amount")
        .optional()
        .isFloat({ min: 0 }).withMessage("Invalid min order amount"),

    body("max_discount")
        .optional({ nullable: true })
        .isFloat({ min: 1 }).withMessage("Max discount must be greater than 0"),

    body("usage_limit")
        .optional({ nullable: true })
        .isInt({ min: 1 }).withMessage("Usage limit must be at least 1"),

    body("expires_at")
        .optional({ nullable: true })
        .isISO8601().withMessage("Invalid expiry date format"),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }

];

const applyCouponValidation = [

    body("code")
        .trim()
        .notEmpty().withMessage("Coupon code is required"),

    body("order_amount")
        .notEmpty().withMessage("Order amount is required")
        .isFloat({ min: 1 }).withMessage("Invalid order amount"),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }

];

module.exports = {
    createCouponValidation,
    applyCouponValidation
};
