const express = require("express");

const router = express.Router();
const protect = require("../middleware/authMiddleware");

const {
    registerValidation,
    verifyOtpValidation,
    resendOtpValidation,
    loginValidation,
    updateProfileValidation,
    changePasswordValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    deleteAccountValidation,
} = require("../middleware/validation");

const {
    registerUser,
    verifyOTP,
    resendOTP,
    loginUser,
    getProfile,
    updateProfile,
    changePassword,
    forgotPassword,
    verifyForgotOTP,
    resetPassword,
    logoutUser,
    deleteAccount,
} = require("../controllers/authController");

router.post(
    "/register",
    registerValidation,
    registerUser
);

router.post(
    "/verify-otp",
    verifyOtpValidation,
    verifyOTP
);

router.post(
    "/resend-otp",
    resendOtpValidation,
    resendOTP
);

router.post(
    "/login",
    loginValidation,
    loginUser
);

router.get(
    "/profile",
    protect,
    getProfile
);

router.put(
    "/profile",
    protect,
    updateProfileValidation,
    updateProfile
);

router.put(
    "/change-password",
    protect,
    changePasswordValidation,
    changePassword
);

router.post(
    "/forgot-password",
    forgotPasswordValidation,
    forgotPassword
);

router.post(
    "/verify-forgot-otp",
    verifyOtpValidation,
    verifyForgotOTP
);

router.put(
    "/reset-password",
    resetPasswordValidation,
    resetPassword
);

router.post(
    "/logout",
    protect,
    logoutUser
);

router.delete(
    "/delete-account",
    protect,
    deleteAccountValidation,
    deleteAccount
);

module.exports = router;



