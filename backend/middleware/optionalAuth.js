const jwt = require("jsonwebtoken");
const db = require("../config/db");

// Optional auth — agar token ho toh user attach karo, nahi ho toh bhi request chalne do
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer")) {
            req.user = null;
            return next();
        }

        const token = authHeader.split(" ")[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const [users] = await db.query(
            `SELECT id, name, email, phone, role FROM users WHERE id = ? AND is_active = true`,
            [decoded.id]
        );

        req.user = users.length > 0 ? users[0] : null;
        next();

    } catch (error) {
        req.user = null;
        next();
    }
};

module.exports = optionalAuth;
