const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// SMTP Connection Check
transporter.verify((error, success) => {
    if (error) {
        console.error("❌ SMTP Verify Error");
        console.error(error);
    } else {
        console.log("✅ SMTP Server is Ready");
    }
});

const sendEmail = async (to, name, otp) => {
    try {

        const html = `
        <div style="font-family:Arial,sans-serif;background:#f4f4f4;padding:30px">
            <div style="max-width:600px;margin:auto;background:#ffffff;border-radius:10px;overflow:hidden;">

                <div style="background:#2563eb;padding:20px;text-align:center;color:white;">
                    <h2>Email Verification</h2>
                </div>

                <div style="padding:30px;">

                    <h3>Hello ${name},</h3>

                    <p>Thank you for registering with us.</p>

                    <p>Your OTP for email verification is:</p>

                    <div style="text-align:center;margin:30px 0;">
                        <span style="display:inline-block;padding:15px 30px;border:2px dashed #2563eb;font-size:32px;font-weight:bold;letter-spacing:8px;color:#2563eb;">
                            ${otp}
                        </span>
                    </div>

                    <p><strong>This OTP will expire in 5 minutes.</strong></p>

                    <p>If you didn't request this OTP, please ignore this email.</p>

                    <hr>

                    <p style="font-size:12px;color:#777;">
                        This is an automated email. Please do not reply.
                    </p>

                </div>

            </div>
        </div>
        `;

        const info = await transporter.sendMail({
            from: `"My App" <${process.env.EMAIL_USER}>`,
            to,
            subject: "Verify Your Email",
            html,
        });

        console.log("✅ Email Sent Successfully");
        console.log("Message ID:", info.messageId);
        console.log("Sent To:", to);

        return true;

    } catch (error) {

        console.error("❌ Email Sending Failed");
        console.error(error);

        return false;
    }
};

module.exports = sendEmail;