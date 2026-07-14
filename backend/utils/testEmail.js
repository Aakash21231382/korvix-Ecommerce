require("dotenv").config();

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const run = async () => {
    console.log("EMAIL_USER:", process.env.EMAIL_USER);
    console.log("EMAIL_PASS length:", process.env.EMAIL_PASS ? process.env.EMAIL_PASS.length : "NOT SET");

    // Step 1: Verify SMTP
    try {
        await transporter.verify();
        console.log("✅ SMTP Verified OK");
    } catch (err) {
        console.error("❌ SMTP Verify Failed:", err.message);
        return;
    }

    // Step 2: Send test email
    try {
        const info = await transporter.sendMail({
            from: `"Test App" <${process.env.EMAIL_USER}>`,
            to: process.env.EMAIL_USER, // apne aap ko bhejo
            subject: "OTP Test Email",
            html: `<h2>Test OTP: <strong>123456</strong></h2><p>Agar ye email aa gayi toh system sahi hai.</p>`,
        });

        console.log("✅ Email Sent!");
        console.log("Message ID:", info.messageId);
        console.log("Accepted:", info.accepted);
        console.log("Rejected:", info.rejected);
    } catch (err) {
        console.error("❌ Email Send Failed:", err.message);
        console.error("Full Error:", err);
    }
};

run();
