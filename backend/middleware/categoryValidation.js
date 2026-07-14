const { body, validationResult } = require("express-validator");

const categoryValidation = [

    body("name")
        .trim()
        .notEmpty()
        .withMessage("Category name is required")
        .isLength({ min: 2, max: 100 })
        .withMessage("Category name must be between 2 and 100 characters"),

    body("description")
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage("Description cannot exceed 1000 characters"),

    body("parent_id")
        .optional({ nullable: true })
        .isInt()
        .withMessage("Parent category must be a number"),

    body("status")
        .optional()
        .isIn(["active", "inactive"])
        .withMessage("Status must be active or inactive"),

    body("is_featured")
        .optional()
        .isBoolean()
        .withMessage("Featured must be true or false"),

    body("sort_order")
        .optional()
        .isInt()
        .withMessage("Sort order must be a number"),

    body("meta_title")
        .optional()
        .trim()
        .isLength({ max: 255 })
        .withMessage("Meta title max 255 characters"),

    body("meta_description")
        .optional()
        .trim()
        .isLength({ max: 500 })
        .withMessage("Meta description max 500 characters"),

    (req, res, next) => {

        const errors = validationResult(req);

        if (!errors.isEmpty()) {
            return res.status(422).json({
                success: false,
                errors: errors.array()
            });
        }

        next();

    }

];

module.exports = categoryValidation;