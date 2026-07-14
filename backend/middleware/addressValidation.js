const { body, validationResult } = require("express-validator");

const addressValidation = [

    body("full_name")
        .trim()
        .notEmpty().withMessage("Full name is required")
        .isLength({ min: 3, max: 100 }).withMessage("Name must be 3-100 characters"),

    body("phone")
        .trim()
        .isMobilePhone("en-IN").withMessage("Invalid phone number"),

    body("address_line1")
        .trim()
        .notEmpty().withMessage("Address is required")
        .isLength({ max: 255 }).withMessage("Address max 255 characters"),

    body("address_line2")
        .optional()
        .trim()
        .isLength({ max: 255 }).withMessage("Address line 2 max 255 characters"),

    body("city")
        .trim()
        .notEmpty().withMessage("City is required"),

    body("state")
        .trim()
        .notEmpty().withMessage("State is required"),

    body("pincode")
        .trim()
        .notEmpty().withMessage("Pincode is required")
        .matches(/^[1-9][0-9]{5}$/).withMessage("Invalid pincode"),

    body("address_type")
        .optional()
        .isIn(["home", "work", "other"]).withMessage("Address type must be home, work or other"),

    body("is_default")
        .optional()
        .isBoolean().withMessage("is_default must be true or false"),

    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }
        next();
    }

];

module.exports = { addressValidation };
