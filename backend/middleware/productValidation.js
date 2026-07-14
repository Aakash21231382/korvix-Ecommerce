const { body, validationResult } = require("express-validator");

const createProductValidation = [

    body("name")
        .notEmpty()
        .withMessage("Product name is required"),

    body("category_id")
        .notEmpty()
        .withMessage("Category is required"),

    body("mrp")
        .isFloat({ min: 0 })
        .withMessage("Invalid MRP"),

    body("selling_price")
        .isFloat({ min: 0 })
        .withMessage("Invalid Selling Price"),

    (req, res, next) => {

        const errors = validationResult(req);

        if (!errors.isEmpty()) {

            return res.status(400).json({

                success: false,

                errors: errors.array()

            });

        }

        next();

    }

];



module.exports = {
    createProductValidation
};