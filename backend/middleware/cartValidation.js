const { body, validationResult } = require("express-validator");

const addToCartValidation = [

    body("product_id")
        .notEmpty().withMessage("Product ID is required")
        .isInt({ min: 1 }).withMessage("Invalid Product ID"),

    body("quantity")
        .optional()
        .isInt({ min: 1 }).withMessage("Quantity must be at least 1"),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }

];

const updateCartValidation = [

    body("quantity")
        .notEmpty().withMessage("Quantity is required")
        .isInt({ min: 1 }).withMessage("Quantity must be at least 1"),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }

];

module.exports = {
    addToCartValidation,
    updateCartValidation
};
