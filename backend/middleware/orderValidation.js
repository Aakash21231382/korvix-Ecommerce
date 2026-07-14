const { body, validationResult } = require("express-validator");

const placeOrderValidation = [

    body("address_id")
        .notEmpty().withMessage("Address is required")
        .isInt({ min: 1 }).withMessage("Invalid address"),

    body("payment_method")
        .optional()
        .isIn(["cod", "online"]).withMessage("Payment method must be cod or online"),

    body("coupon_id")
        .optional({ nullable: true })
        .isInt({ min: 1 }).withMessage("Invalid coupon"),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }

];

module.exports = { placeOrderValidation };
