const jwt = require("jsonwebtoken");
const db = require("../config/db");

const protect = async (req, res, next) => {

    try {

        let token;

        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith("Bearer")
        ) {

            token = req.headers.authorization.split(" ")[1];

        }

        if (!token) {

            return res.status(401).json({
                success: false,
                message: "Access Denied. No Token Provided."
            });

        }

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const [users] = await db.query(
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
            [decoded.id]
        );

        if (users.length === 0) {

            return res.status(404).json({
                success: false,
                message: "User not found"
            });

        }

        if (!users[0].is_active) {

            return res.status(403).json({
                success: false,
                message: "Account is deactivated"
            });

        }

        req.user = users[0];

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or Expired Token"
        });

    }

};

module.exports = protect;