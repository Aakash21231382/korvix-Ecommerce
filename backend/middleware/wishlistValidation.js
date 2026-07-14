const { body, validationResult } = require("express-validator");

const addWishlistValidation = [

    body("product_id")
        .notEmpty()
        .withMessage("Product ID is required")
        .isInt()
        .withMessage("Product ID must be an integer"),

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

    addWishlistValidation

};