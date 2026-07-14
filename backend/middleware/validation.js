const { body, validationResult } = require("express-validator");

const registerValidation = [

    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .isLength({ min: 3, max: 50 })
        .withMessage("Name must be between 3 and 50 characters"),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Valid email is required")
        .normalizeEmail(),

    body("phone")
        .trim()
        .isMobilePhone("en-IN")
        .withMessage("Invalid phone number"),

    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters")
        .matches(/[A-Z]/)
        .withMessage("Password must contain one uppercase letter")
        .matches(/[a-z]/)
        .withMessage("Password must contain one lowercase letter")
        .matches(/[0-9]/)
        .withMessage("Password must contain one number")
        .matches(/[!@#$%^&*]/)
        .withMessage("Password must contain one special character"),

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


const verifyOtpValidation = [

    body("email")
        .isEmail()
        .withMessage("Valid email is required")
        .normalizeEmail(),

    body("otp")
        .isLength({ min: 6, max: 6 })
        .withMessage("OTP must be 6 digits"),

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


const resendOtpValidation = [

    body("email")
        .trim()
        .isEmail()
        .withMessage("Valid email is required")
        .normalizeEmail(),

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

const loginValidation = [

    body("email")
        .isEmail()
        .withMessage("Valid email is required")
        .normalizeEmail(),

    body("password")
        .notEmpty()
        .withMessage("Password is required"),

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

const updateProfileValidation = [

    body("name")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .isLength({ min: 3, max: 50 }),

    body("phone")
        .trim()
        .isMobilePhone("en-IN")
        .withMessage("Invalid phone number"),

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

const changePasswordValidation = [

    body("oldPassword")
        .notEmpty()
        .withMessage("Old password is required"),

    body("newPassword")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters")
        .matches(/[A-Z]/)
        .withMessage("Must contain one uppercase letter")
        .matches(/[a-z]/)
        .withMessage("Must contain one lowercase letter")
        .matches(/[0-9]/)
        .withMessage("Must contain one number")
        .matches(/[!@#$%^&*]/)
        .withMessage("Must contain one special character"),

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

const forgotPasswordValidation = [

    body("email")
        .trim()
        .isEmail()
        .withMessage("Valid email is required")
        .normalizeEmail(),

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

const resetPasswordValidation = [

    body("email")
        .isEmail()
        .withMessage("Valid email is required"),

    body("otp")
        .isLength({ min: 6, max: 6 })
        .withMessage("OTP must be 6 digits"),

    body("newPassword")
        .isLength({ min: 8 })
        .withMessage("Password must be at least 8 characters")
        .matches(/[A-Z]/)
        .withMessage("One uppercase required")
        .matches(/[a-z]/)
        .withMessage("One lowercase required")
        .matches(/[0-9]/)
        .withMessage("One number required")
        .matches(/[!@#$%^&*]/)
        .withMessage("One special character required"),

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


const deleteAccountValidation = [

    body("password")
        .notEmpty()
        .withMessage("Password is required"),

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
    registerValidation,
    verifyOtpValidation,
    loginValidation,
    updateProfileValidation,
    resendOtpValidation,
    changePasswordValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    deleteAccountValidation
};