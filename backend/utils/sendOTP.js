const crypto = require("crypto");

const db = require("../config/db");
const generateOTP = require("./generateOTP");
const sendEmail = require("../config/mail");

const sendOTP = async (userId, email, name) => {
    try {

        // Generate OTP
        const otp = generateOTP();

        // Hash OTP
        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        // OTP Expiry — 5 minutes
        const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

        // Save OTP hash + expiry in DB
        await db.query(
            `UPDATE users
             SET otp_hash = ?,
                 otp_expiry = ?
             WHERE id = ?`,
            [otpHash, otpExpiry, userId]
        );

        // Send OTP via Email
        const emailSent = await sendEmail(email, name, otp);

        if (!emailSent) {
            console.error("❌ OTP email failed for:", email);
            return false;
        }

        console.log(`✅ OTP sent to ${email}`);
        return true;

    } catch (error) {
        console.error("❌ sendOTP Error:", error.message);
        return false;
    }
};

module.exports = sendOTP;
