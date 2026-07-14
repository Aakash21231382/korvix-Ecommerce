const bcrypt = require("bcrypt");
const crypto = require("crypto");

const db = require("../config/db");
const sendOTP = require("../utils/sendOTP");

const generateToken = require("../utils/generateToken");


const generateOTP = require("../utils/generateOTP");
const sendEmail = require("../config/mail");


// ─── Register ────────────────────────────────────────────────────────────────

const registerUser = async (req, res) => {
    try {

        const { name, email, phone, password, role } = req.body;

        // Only allow 'user' or 'seller' roles from public registration
        const allowedRoles = ['user', 'seller'];
        const userRole = allowedRoles.includes(role) ? role : 'user';

        // Email already registered?
        const [emailUser] = await db.query(
            "SELECT id FROM users WHERE email = ?",
            [email]
        );

        if (emailUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        // Phone already registered?
        const [phoneUser] = await db.query(
            "SELECT id FROM users WHERE phone = ?",
            [phone]
        );

        if (phoneUser.length > 0) {
            return res.status(409).json({
                success: false,
                message: "Phone already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Insert user with role
        const [result] = await db.query(
            `INSERT INTO users (name, email, phone, password, role)
             VALUES (?, ?, ?, ?, ?)`,
            [name, email, phone, hashedPassword, userRole]
        );

        const userId = result.insertId;

        // Send OTP
        const otpSent = await sendOTP(userId, email, name);

        if (!otpSent) {
            return res.status(500).json({
                success: false,
                message: "Registration successful but failed to send OTP. Please use resend OTP."
            });
        }

        return res.status(201).json({
            success: true,
            message: "Registration successful. Please verify your email with the OTP sent."
        });

    } catch (error) {

        console.error("❌ registerUser Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};


// ─── Verify OTP ──────────────────────────────────────────────────────────────

const verifyOTP = async (req, res) => {
    try {

        const { email, otp } = req.body;

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = users[0];

        if (user.is_verified) {
            return res.status(400).json({
                success: false,
                message: "Email already verified"
            });
        }

        if (!user.otp_hash || !user.otp_expiry) {
            return res.status(400).json({
                success: false,
                message: "OTP not found. Please request a new OTP."
            });
        }

        if (new Date() > new Date(user.otp_expiry)) {
            return res.status(400).json({
                success: false,
                message: "OTP expired. Please request a new OTP."
            });
        }

        const hashOTP = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        if (hashOTP !== user.otp_hash) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // Mark user as verified, clear OTP
        await db.query(
            `UPDATE users
             SET is_verified = true,
                 otp_hash = NULL,
                 otp_expiry = NULL
             WHERE id = ?`,
            [user.id]
        );

        return res.status(200).json({
            success: true,
            message: "Email verified successfully"
        });

    } catch (error) {

        console.error("❌ verifyOTP Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};


// ─── Resend OTP ───────────────────────────────────────────────────────────────

const resendOTP = async (req, res) => {
    try {

        const { email } = req.body;

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = users[0];

        if (user.is_verified) {
            return res.status(400).json({
                success: false,
                message: "Email already verified"
            });
        }

        // Send new OTP
        const otpSent = await sendOTP(user.id, user.email, user.name);

        if (!otpSent) {
            return res.status(500).json({
                success: false,
                message: "Failed to send OTP. Please try again."
            });
        }

        return res.status(200).json({
            success: true,
            message: "New OTP sent successfully"
        });

    } catch (error) {

        console.error("❌ resendOTP Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};

const loginUser = async (req, res) => {

    try {

        const { email, password } = req.body;

        const [users] = await db.query(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        if (users.length === 0) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });

        }

        const user = users[0];

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });

        }


        if (!user.is_active) {

            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated."
            });
        
        }

        if (!user.is_verified) {

            return res.status(403).json({
                success: false,
                message: "Please verify your email first"
            });

        }

        const token = generateToken(user.id);

        delete user.password;
        delete user.otp_hash;
        delete user.otp_expiry;

        return res.status(200).json({

            success: true,

            message: "Login Successful",

            token,

            user

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const getProfile = async (req, res) => {

    try {

        return res.status(200).json({

            success: true,

            user: req.user

        });

    } catch (error) {

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const updateProfile = async (req, res) => {

    try {

        const { name, phone } = req.body;

        // Phone duplicate check
        const [existPhone] = await db.query(
            "SELECT id FROM users WHERE phone=? AND id!=?",
            [phone, req.user.id]
        );

        if (existPhone.length > 0) {

            return res.status(400).json({
                success: false,
                message: "Phone number already exists"
            });

        }

        await db.query(
            `UPDATE users
             SET name=?,
                 phone=?
             WHERE id=?`,
            [
                name,
                phone,
                req.user.id
            ]
        );

        const [user] = await db.query(
            `SELECT
                id,
                name,
                email,
                phone,
                role,
                is_verified,
                is_active,
                created_at
             FROM users
             WHERE id=?`,
            [req.user.id]
        );

        return res.status(200).json({

            success: true,

            message: "Profile updated successfully",

            user: user[0]

        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({

            success: false,

            message: "Internal Server Error"

        });

    }

};

const changePassword = async (req, res) => {

    try {

        const { oldPassword, newPassword } = req.body;

        const [users] = await db.query(
            "SELECT password FROM users WHERE id=?",
            [req.user.id]
        );

        const user = users[0];

        const isMatch = await bcrypt.compare(
            oldPassword,
            user.password
        );

        if (!isMatch) {

            return res.status(400).json({
                success: false,
                message: "Old password is incorrect"
            });

        }

        const samePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (samePassword) {

            return res.status(400).json({
                success: false,
                message: "New password cannot be the same as the old password"
            });

        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await db.query(
            "UPDATE users SET password=? WHERE id=?",
            [
                hashedPassword,
                req.user.id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

const forgotPassword = async (req, res) => {

    try {

        const { email } = req.body;

        const [users] = await db.query(
            "SELECT id, name, email, is_verified FROM users WHERE email = ?",
            [email]
        );

        // Generic response for security
        if (users.length === 0) {
            return res.status(200).json({
                success: true,
                message: "If the email exists, an OTP has been sent."
            });
        }

        const user = users[0];

        if (!user.is_verified) {
            return res.status(400).json({
                success: false,
                message: "Please verify your email first."
            });
        }

        const otp = generateOTP();

        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        const expiry = new Date(Date.now() + 5 * 60 * 1000);

        await db.query(
            `UPDATE users
             SET forgot_otp_hash = ?,
                 forgot_otp_expiry = ?
             WHERE id = ?`,
            [
                otpHash,
                expiry,
                user.id
            ]
        );

        const emailSent = await sendEmail(
            user.email,
            user.name,
            otp
        );

        if (!emailSent) {
            return res.status(500).json({
                success: false,
                message: "Failed to send OTP email"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Forgot password OTP sent successfully."
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};


const verifyForgotOTP = async (req, res) => {

    try {

        const { email, otp } = req.body;

        const [users] = await db.query(
            "SELECT * FROM users WHERE email=?",
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = users[0];

        if (!user.forgot_otp_hash || !user.forgot_otp_expiry) {
            return res.status(400).json({
                success: false,
                message: "OTP not found"
            });
        }

        if (new Date() > new Date(user.forgot_otp_expiry)) {
            return res.status(400).json({
                success: false,
                message: "OTP expired"
            });
        }

        const enteredHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        if (enteredHash !== user.forgot_otp_hash) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

const resetPassword = async (req, res) => {

    try {

        const { email, otp, newPassword } = req.body;

        const [users] = await db.query(
            "SELECT * FROM users WHERE email=?",
            [email]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const user = users[0];

        if (!user.forgot_otp_hash || !user.forgot_otp_expiry) {
            return res.status(400).json({
                success: false,
                message: "OTP not found"
            });
        }

        if (new Date() > new Date(user.forgot_otp_expiry)) {
            return res.status(400).json({
                success: false,
                message: "OTP expired"
            });
        }

        const enteredHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        if (enteredHash !== user.forgot_otp_hash) {
            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        const samePassword = await bcrypt.compare(
            newPassword,
            user.password
        );

        if (samePassword) {
            return res.status(400).json({
                success: false,
                message: "New password cannot be the same as the old password"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await db.query(
            `UPDATE users
             SET password = ?,
                 forgot_otp_hash = NULL,
                 forgot_otp_expiry = NULL
             WHERE id = ?`,
            [
                hashedPassword,
                user.id
            ]
        );

        return res.status(200).json({
            success: true,
            message: "Password reset successfully"
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

const logoutUser = async (req, res) => {

    try {

        return res.status(200).json({
            success: true,
            message: "Logout Successful"
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

const deleteAccount = async (req, res) => {

    try {

        const { password } = req.body;

        const [users] = await db.query(
            "SELECT password FROM users WHERE id=?",
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            users[0].password
        );

        if (!isMatch) {

            return res.status(400).json({
                success: false,
                message: "Incorrect password"
            });

        }

        await db.query(
            `UPDATE users
             SET is_active = false
             WHERE id=?`,
            [req.user.id]
        );

        return res.status(200).json({
            success: true,
            message: "Account deleted successfully"
        });

    } catch (error) {

        console.log(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

};

module.exports = {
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
    deleteAccount
};
