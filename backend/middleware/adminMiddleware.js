// ─── Admin Role Middleware ────────────────────────────────────────────────────
// Use this AFTER protect middleware. Ensures only admins can access the route.

const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Access Denied. Admins only."
    });
};

// ─── Seller OR Admin Middleware ───────────────────────────────────────────────
// Use this for routes that both sellers and admins can access
// (e.g. product management, order management, shipping updates)

const isSellerOrAdmin = (req, res, next) => {
    if (req.user && (req.user.role === "seller" || req.user.role === "admin")) {
        return next();
    }
    return res.status(403).json({
        success: false,
        message: "Access Denied. Seller or Admin only."
    });
};

module.exports = isAdmin;
module.exports.isSellerOrAdmin = isSellerOrAdmin;
