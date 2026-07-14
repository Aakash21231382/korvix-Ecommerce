require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const db = require("./config/db");

// ─── Auto Migration: ensure seller_id exists on products ─────────────────────
const runMigrations = async () => {
    try {
        // Add seller_id to products if not exists
        await db.query(`
            ALTER TABLE products
            ADD COLUMN IF NOT EXISTS seller_id INT DEFAULT NULL
        `);
        // Add FK only if not already there (ignore error if already exists)
        await db.query(`
            ALTER TABLE products
            ADD CONSTRAINT fk_products_seller
            FOREIGN KEY (seller_id) REFERENCES users(id) ON DELETE SET NULL
        `).catch(() => {}); // ignore if FK already exists

        // Ensure commission columns on orders
        await db.query(`
            ALTER TABLE orders
            ADD COLUMN IF NOT EXISTS commission_rate   DECIMAL(5,2)  NOT NULL DEFAULT 10.00,
            ADD COLUMN IF NOT EXISTS commission_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
            ADD COLUMN IF NOT EXISTS seller_earnings   DECIMAL(10,2) NOT NULL DEFAULT 0
        `).catch(() => {});

        console.log("✅ Migrations applied");
    } catch (err) {
        console.error("⚠️  Migration warning:", err.message);
    }
};

runMigrations();

const app = express();

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (mobile apps, curl, Postman)
        if (!origin) return callback(null, true);
        
        const allowedOrigins = [
            process.env.FRONTEND_URL || "http://localhost:5173",
            "http://localhost:5173",   // User frontend
            "http://localhost:5174",   // Admin panel (Vite second instance)
            "http://localhost:5175",   // fallback
            "http://127.0.0.1:5173",
            "http://127.0.0.1:5174",
        ];
        
        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(null, true); // Allow all origins in development
        }
    },
    credentials: true,
}));

app.use(helmet());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

// ─── Rate Limiter ─────────────────────────────────────────────────────────────

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'production' ? 200 : 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many requests. Please try again later." },
    skip: (req) => process.env.NODE_ENV !== 'production', // skip rate limiting in development
});

app.use(limiter);

// ─── Routes ───────────────────────────────────────────────────────────────────

// Auth
const authRoutes          = require("./routes/authRoutes");

// Products & Catalog
const categoryRoutes      = require("./routes/categoryRoutes");
const brandRoutes         = require("./routes/brandRoutes");
const productRoutes       = require("./routes/productRoutes");
const productImageRoutes  = require("./routes/productImageRoutes");
const uploadRoutes        = require("./routes/uploadRoutes");

// Shopping
const wishlistRoutes      = require("./routes/wishlistRoutes");
const cartRoutes          = require("./routes/cartRoutes");
const addressRoutes       = require("./routes/addressRoutes");
const couponRoutes        = require("./routes/couponRoutes");
const orderRoutes         = require("./routes/orderRoutes");

// Payment
const paymentRoutes       = require("./routes/paymentRoutes");

// Post-Order
const returnRoutes        = require("./routes/returnRoutes");
const shippingRoutes      = require("./routes/shippingRoutes");
const reviewRoutes        = require("./routes/reviewRoutes");

// Discovery
const searchRoutes        = require("./routes/searchRoutes");
const bannerRoutes        = require("./routes/bannerRoutes");
const cmsRoutes           = require("./routes/cmsRoutes");

// User Features
const notificationRoutes  = require("./routes/notificationRoutes");
const walletRoutes        = require("./routes/walletRoutes");
const loyaltyRoutes       = require("./routes/loyaltyRoutes");

// Support
const supportRoutes       = require("./routes/supportRoutes");

// Admin
const adminRoutes         = require("./routes/adminRoutes");

// ─── Mount Routes ─────────────────────────────────────────────────────────────

app.use("/api/auth",            authRoutes);

app.use("/api/categories",      categoryRoutes);
app.use("/api/brands",          brandRoutes);
app.use("/api/products",        productRoutes);
app.use("/api/products",        productImageRoutes);
app.use("/api/upload",          uploadRoutes);

app.use("/api/wishlist",        wishlistRoutes);
app.use("/api/cart",            cartRoutes);
app.use("/api/addresses",       addressRoutes);
app.use("/api/coupons",         couponRoutes);
app.use("/api/orders",          orderRoutes);

app.use("/api/payments",        paymentRoutes);

app.use("/api/returns",         returnRoutes);
app.use("/api/shipping",        shippingRoutes);
app.use("/api/reviews",         reviewRoutes);

app.use("/api/search",          searchRoutes);
app.use("/api/banners",         bannerRoutes);
app.use("/api/cms",             cmsRoutes);

app.use("/api/notifications",   notificationRoutes);
app.use("/api/wallet",          walletRoutes);
app.use("/api/loyalty",         loyaltyRoutes);

app.use("/api/support",         supportRoutes);
app.use("/api/admin",           adminRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "🚀 E-Commerce API Running Successfully",
        version: "2.0.0",
        modules: [
            "Auth", "Categories", "Brands", "Products", "Upload",
            "Wishlist", "Cart", "Address", "Coupon", "Orders",
            "Payments (Razorpay)", "Returns", "Shipping", "Reviews",
            "Search", "Banners", "CMS", "Notifications",
            "Wallet", "Loyalty", "Support", "Admin"
        ]
    });
});

// ─── 404 Handler ──────────────────────────────────────────────────────────────

app.use((req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────

app.use((err, req, res, next) => {
    console.error("❌ Global Error:", err.message);
    res.status(500).json({ success: false, message: "Internal Server Error" });
});

// ─── Start Server ─────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server Running On Port ${PORT}`);
    console.log(`📦 E-Commerce API v2.0.0`);
});
