-- ═══════════════════════════════════════════════════════════════════════════════
--  MASTER SCHEMA — Korvix E-Commerce Platform
--  Version: 2.0 (Updated — includes all columns & tables)
--
--  HOW TO USE:
--  1. Open MySQL Workbench
--  2. File → Open SQL Script → select this file
--  3. Run All (Ctrl+Shift+Enter)
--
--  Safe to run multiple times — uses CREATE IF NOT EXISTS & ADD COLUMN IF NOT EXISTS
-- ═══════════════════════════════════════════════════════════════════════════════

CREATE DATABASE IF NOT EXISTS ecommerce
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ecommerce;

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. USERS
--    - role: user | seller | admin
--    - seller registers on frontend, admin only via DB/seed
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id                  INT           AUTO_INCREMENT PRIMARY KEY,
    name                VARCHAR(100)  NOT NULL,
    email               VARCHAR(150)  NOT NULL UNIQUE,
    phone               VARCHAR(15)   NOT NULL UNIQUE,
    password            VARCHAR(255)  NOT NULL,
    role                ENUM('user','seller','admin') NOT NULL DEFAULT 'user',
    is_verified         BOOLEAN       NOT NULL DEFAULT FALSE,
    is_active           BOOLEAN       NOT NULL DEFAULT TRUE,
    otp_hash            VARCHAR(255)  DEFAULT NULL,
    otp_expiry          DATETIME      DEFAULT NULL,
    forgot_otp_hash     VARCHAR(255)  DEFAULT NULL,
    forgot_otp_expiry   DATETIME      DEFAULT NULL,
    created_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. CATEGORIES  (self-referencing for sub-categories via parent_id)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS categories (
    id                  INT           AUTO_INCREMENT PRIMARY KEY,
    name                VARCHAR(100)  NOT NULL,
    slug                VARCHAR(150)  NOT NULL UNIQUE,
    description         TEXT          DEFAULT NULL,
    parent_id           INT           DEFAULT NULL,
    status              ENUM('active','inactive') NOT NULL DEFAULT 'active',
    is_featured         BOOLEAN       NOT NULL DEFAULT FALSE,
    sort_order          INT           NOT NULL DEFAULT 0,
    image               VARCHAR(500)  DEFAULT NULL,
    meta_title          VARCHAR(255)  DEFAULT NULL,
    meta_description    VARCHAR(500)  DEFAULT NULL,
    deleted_at          DATETIME      DEFAULT NULL,
    created_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. BRANDS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS brands (
    id          INT           AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL UNIQUE,
    slug        VARCHAR(150)  NOT NULL UNIQUE,
    logo        VARCHAR(500)  DEFAULT NULL,
    is_active   BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. PRODUCTS
--    - seller_id: links product to a seller user (NULL = admin-owned)
--    - return_policy: per-product return window
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS products (
    id                  INT           AUTO_INCREMENT PRIMARY KEY,
    seller_id           INT           DEFAULT NULL,                        -- NEW: seller ownership
    name                VARCHAR(255)  NOT NULL,
    slug                VARCHAR(300)  NOT NULL UNIQUE,
    short_description   TEXT          DEFAULT NULL,
    description         LONGTEXT      DEFAULT NULL,
    category_id         INT           NOT NULL,
    brand_id            INT           DEFAULT NULL,
    brand               VARCHAR(100)  DEFAULT NULL,
    sku                 VARCHAR(100)  DEFAULT NULL UNIQUE,
    barcode             VARCHAR(100)  DEFAULT NULL,
    mrp                 DECIMAL(10,2) NOT NULL DEFAULT 0,
    selling_price       DECIMAL(10,2) NOT NULL DEFAULT 0,
    discount            DECIMAL(5,2)  NOT NULL DEFAULT 0,
    stock               INT           NOT NULL DEFAULT 0,
    min_stock           INT           NOT NULL DEFAULT 5,
    thumbnail           VARCHAR(500)  DEFAULT NULL,
    weight              DECIMAL(8,2)  DEFAULT NULL,
    length              DECIMAL(8,2)  DEFAULT NULL,
    width               DECIMAL(8,2)  DEFAULT NULL,
    height              DECIMAL(8,2)  DEFAULT NULL,
    color               VARCHAR(100)  DEFAULT NULL,
    size                VARCHAR(100)  DEFAULT NULL,
    material            VARCHAR(100)  DEFAULT NULL,
    warranty            VARCHAR(100)  DEFAULT NULL,
    return_policy       ENUM('7_days_replacement','7_days_return','10_days_replacement','no_return','non_returnable')
                        NOT NULL DEFAULT '7_days_replacement',             -- NEW
    avg_rating          DECIMAL(3,2)  NOT NULL DEFAULT 0,
    review_count        INT           NOT NULL DEFAULT 0,
    is_featured         BOOLEAN       NOT NULL DEFAULT FALSE,
    is_trending         BOOLEAN       NOT NULL DEFAULT FALSE,
    is_new_arrival      BOOLEAN       NOT NULL DEFAULT FALSE,
    status              ENUM('active','inactive','draft') NOT NULL DEFAULT 'active',
    meta_title          VARCHAR(255)  DEFAULT NULL,
    meta_description    TEXT          DEFAULT NULL,
    keywords            TEXT          DEFAULT NULL,
    deleted_at          DATETIME      DEFAULT NULL,
    created_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (seller_id)   REFERENCES users(id)       ON DELETE SET NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (brand_id)    REFERENCES brands(id)      ON DELETE SET NULL
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. PRODUCT IMAGES
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS product_images (
    id              INT           AUTO_INCREMENT PRIMARY KEY,
    product_id      INT           NOT NULL,
    image_url       VARCHAR(500)  NOT NULL,
    image           VARCHAR(500)  DEFAULT NULL,
    public_id       VARCHAR(255)  DEFAULT NULL,
    is_thumbnail    BOOLEAN       NOT NULL DEFAULT FALSE,
    sort_order      INT           NOT NULL DEFAULT 0,
    created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. WISHLIST
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wishlist (
    id          INT       AUTO_INCREMENT PRIMARY KEY,
    user_id     INT       NOT NULL,
    product_id  INT       NOT NULL,
    is_deleted  TINYINT   NOT NULL DEFAULT 0,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_wishlist (user_id, product_id),
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. CART
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cart (
    id          INT       AUTO_INCREMENT PRIMARY KEY,
    user_id     INT       NOT NULL,
    product_id  INT       NOT NULL,
    quantity    INT       NOT NULL DEFAULT 1,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_cart_item (user_id, product_id),
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. ADDRESSES
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS addresses (
    id              INT           AUTO_INCREMENT PRIMARY KEY,
    user_id         INT           NOT NULL,
    full_name       VARCHAR(100)  NOT NULL,
    phone           VARCHAR(15)   NOT NULL,
    address_line1   VARCHAR(255)  NOT NULL,
    address_line2   VARCHAR(255)  DEFAULT NULL,
    city            VARCHAR(100)  NOT NULL,
    state           VARCHAR(100)  NOT NULL,
    pincode         VARCHAR(10)   NOT NULL,
    country         VARCHAR(50)   NOT NULL DEFAULT 'India',
    address_type    ENUM('home','work','other') NOT NULL DEFAULT 'home',
    is_default      BOOLEAN       NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 9. COUPONS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
    id                  INT           AUTO_INCREMENT PRIMARY KEY,
    code                VARCHAR(20)   NOT NULL UNIQUE,
    discount_type       ENUM('flat','percent') NOT NULL,
    discount_value      DECIMAL(10,2) NOT NULL,
    min_order_amount    DECIMAL(10,2) NOT NULL DEFAULT 0,
    max_discount        DECIMAL(10,2) DEFAULT NULL,
    usage_limit         INT           DEFAULT NULL,
    used_count          INT           NOT NULL DEFAULT 0,
    is_active           BOOLEAN       NOT NULL DEFAULT TRUE,
    expires_at          DATETIME      DEFAULT NULL,
    created_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 10. COUPON USAGE
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupon_usage (
    id          INT       AUTO_INCREMENT PRIMARY KEY,
    coupon_id   INT       NOT NULL,
    user_id     INT       NOT NULL,
    order_id    INT       DEFAULT NULL,
    used_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (coupon_id) REFERENCES coupons(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 11. ORDERS
--    - commission_rate/amount/seller_earnings: 10% platform commission
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS orders (
    id                  INT           AUTO_INCREMENT PRIMARY KEY,
    user_id             INT           NOT NULL,
    address_id          INT           NOT NULL,
    address_snapshot    TEXT          NOT NULL,
    total_amount        DECIMAL(10,2) NOT NULL,
    discount_amount     DECIMAL(10,2) NOT NULL DEFAULT 0,
    final_amount        DECIMAL(10,2) NOT NULL,
    commission_rate     DECIMAL(5,2)  NOT NULL DEFAULT 10.00,               -- NEW
    commission_amount   DECIMAL(10,2) NOT NULL DEFAULT 0,                   -- NEW
    seller_earnings     DECIMAL(10,2) NOT NULL DEFAULT 0,                   -- NEW
    coupon_id           INT           DEFAULT NULL,
    payment_method      ENUM('cod','online') NOT NULL DEFAULT 'cod',
    payment_status      ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
    order_status        ENUM('pending','confirmed','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
    created_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (address_id) REFERENCES addresses(id),
    FOREIGN KEY (coupon_id)  REFERENCES coupons(id)  ON DELETE SET NULL
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 12. ORDER ITEMS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS order_items (
    id          INT           AUTO_INCREMENT PRIMARY KEY,
    order_id    INT           NOT NULL,
    product_id  INT           NOT NULL,
    quantity    INT           NOT NULL,
    price       DECIMAL(10,2) NOT NULL,
    subtotal    DECIMAL(10,2) NOT NULL,
    created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id)   REFERENCES orders(id)   ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 13. PAYMENTS  (Razorpay integration)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payments (
    id                    INT           AUTO_INCREMENT PRIMARY KEY,
    order_id              INT           NOT NULL,
    user_id               INT           NOT NULL,
    razorpay_order_id     VARCHAR(255)  DEFAULT NULL,
    razorpay_payment_id   VARCHAR(255)  DEFAULT NULL,
    razorpay_signature    VARCHAR(500)  DEFAULT NULL,
    amount                DECIMAL(10,2) NOT NULL,
    currency              VARCHAR(10)   NOT NULL DEFAULT 'INR',
    status                ENUM('created','paid','failed','refunded') NOT NULL DEFAULT 'created',
    method                VARCHAR(50)   DEFAULT NULL,
    refund_id             VARCHAR(255)  DEFAULT NULL,
    refund_amount         DECIMAL(10,2) DEFAULT NULL,
    created_at            TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (user_id)  REFERENCES users(id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 14. SHIPMENTS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shipments (
    id                  INT          AUTO_INCREMENT PRIMARY KEY,
    order_id            INT          NOT NULL UNIQUE,
    tracking_number     VARCHAR(100) DEFAULT NULL,
    courier             VARCHAR(100) DEFAULT NULL,
    status              ENUM('pending','picked','in_transit','out_for_delivery','delivered','failed')
                        NOT NULL DEFAULT 'pending',
    estimated_delivery  DATE         DEFAULT NULL,
    delivered_at        DATETIME     DEFAULT NULL,
    created_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 15. TRACKING HISTORY
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tracking_history (
    id          INT          AUTO_INCREMENT PRIMARY KEY,
    order_id    INT          NOT NULL,
    status      VARCHAR(100) NOT NULL,
    message     TEXT         DEFAULT NULL,
    location    VARCHAR(255) DEFAULT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 16. RETURNS & REFUNDS
--    - description: additional details from customer (NEW)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS returns (
    id              INT           AUTO_INCREMENT PRIMARY KEY,
    order_id        INT           NOT NULL,
    user_id         INT           NOT NULL,
    reason          TEXT          NOT NULL,
    description     TEXT          DEFAULT NULL,                              -- NEW
    status          ENUM('requested','approved','rejected','picked','refunded')
                    NOT NULL DEFAULT 'requested',
    refund_amount   DECIMAL(10,2) DEFAULT NULL,
    refund_id       VARCHAR(255)  DEFAULT NULL,
    admin_note      TEXT          DEFAULT NULL,
    images          JSON          DEFAULT NULL,
    created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (user_id)  REFERENCES users(id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 17. REVIEWS & RATINGS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS reviews (
    id              INT          AUTO_INCREMENT PRIMARY KEY,
    user_id         INT          NOT NULL,
    product_id      INT          NOT NULL,
    order_id        INT          NOT NULL,
    rating          TINYINT      NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title           VARCHAR(255) DEFAULT NULL,
    comment         TEXT         DEFAULT NULL,
    images          JSON         DEFAULT NULL,
    is_verified     BOOLEAN      NOT NULL DEFAULT TRUE,
    is_approved     BOOLEAN      NOT NULL DEFAULT TRUE,
    helpful_count   INT          NOT NULL DEFAULT 0,
    created_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_review (user_id, product_id, order_id),
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 18. NOTIFICATIONS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notifications (
    id          INT          AUTO_INCREMENT PRIMARY KEY,
    user_id     INT          NOT NULL,
    title       VARCHAR(255) NOT NULL,
    message     TEXT         NOT NULL,
    type        ENUM('order','offer','system','payment','review') NOT NULL DEFAULT 'system',
    is_read     BOOLEAN      NOT NULL DEFAULT FALSE,
    data        JSON         DEFAULT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 19. BANNERS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS banners (
    id          INT          AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    image_url   VARCHAR(500) NOT NULL,
    link        VARCHAR(500) DEFAULT NULL,
    position    ENUM('hero','middle','sidebar','popup') NOT NULL DEFAULT 'hero',
    sort_order  INT          NOT NULL DEFAULT 0,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    starts_at   DATETIME     DEFAULT NULL,
    ends_at     DATETIME     DEFAULT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 20. CMS PAGES
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cms_pages (
    id          INT          AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(255) NOT NULL,
    slug        VARCHAR(255) NOT NULL UNIQUE,
    content     LONGTEXT     NOT NULL,
    meta_title  VARCHAR(255) DEFAULT NULL,
    meta_desc   VARCHAR(500) DEFAULT NULL,
    is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 21. OFFERS & DEALS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS offers (
    id              INT           AUTO_INCREMENT PRIMARY KEY,
    title           VARCHAR(255)  NOT NULL,
    description     TEXT          DEFAULT NULL,
    discount_type   ENUM('flat','percent') NOT NULL,
    discount_value  DECIMAL(10,2) NOT NULL,
    applies_to      ENUM('product','category','brand') NOT NULL,
    reference_id    INT           NOT NULL,
    starts_at       DATETIME      DEFAULT NULL,
    ends_at         DATETIME      DEFAULT NULL,
    is_active       BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMP     DEFAULT CURRENT_TIMESTAMP
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 22. SUPPORT TICKETS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS support_tickets (
    id          INT          AUTO_INCREMENT PRIMARY KEY,
    user_id     INT          NOT NULL,
    order_id    INT          DEFAULT NULL,
    subject     VARCHAR(255) NOT NULL,
    message     TEXT         NOT NULL,
    status      ENUM('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
    priority    ENUM('low','medium','high') NOT NULL DEFAULT 'medium',
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)  REFERENCES users(id),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS ticket_replies (
    id          INT       AUTO_INCREMENT PRIMARY KEY,
    ticket_id   INT       NOT NULL,
    user_id     INT       NOT NULL,
    message     TEXT      NOT NULL,
    is_admin    BOOLEAN   NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)   REFERENCES users(id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 23. WALLET
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS wallet (
    id          INT           AUTO_INCREMENT PRIMARY KEY,
    user_id     INT           NOT NULL UNIQUE,
    balance     DECIMAL(10,2) NOT NULL DEFAULT 0,
    updated_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
    id          INT           AUTO_INCREMENT PRIMARY KEY,
    user_id     INT           NOT NULL,
    type        ENUM('credit','debit') NOT NULL,
    amount      DECIMAL(10,2) NOT NULL,
    description VARCHAR(255)  DEFAULT NULL,
    reference   VARCHAR(255)  DEFAULT NULL,
    balance     DECIMAL(10,2) NOT NULL,
    created_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 24. LOYALTY POINTS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS loyalty_points (
    id          INT       AUTO_INCREMENT PRIMARY KEY,
    user_id     INT       NOT NULL UNIQUE,
    points      INT       NOT NULL DEFAULT 0,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS loyalty_transactions (
    id          INT          AUTO_INCREMENT PRIMARY KEY,
    user_id     INT          NOT NULL,
    type        ENUM('earn','redeem') NOT NULL,
    points      INT          NOT NULL,
    description VARCHAR(255) DEFAULT NULL,
    reference   VARCHAR(255) DEFAULT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 25. SEARCH HISTORY
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS search_history (
    id          INT          AUTO_INCREMENT PRIMARY KEY,
    user_id     INT          DEFAULT NULL,
    query       VARCHAR(255) NOT NULL,
    created_at  TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 26. RECENTLY VIEWED
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS recently_viewed (
    id          INT       AUTO_INCREMENT PRIMARY KEY,
    user_id     INT       NOT NULL,
    product_id  INT       NOT NULL,
    viewed_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_view (user_id, product_id),
    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 27. PINCODE SERVICEABILITY
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS pincodes (
    id              INT          AUTO_INCREMENT PRIMARY KEY,
    pincode         VARCHAR(10)  NOT NULL UNIQUE,
    city            VARCHAR(100) NOT NULL,
    state           VARCHAR(100) NOT NULL,
    is_serviceable  BOOLEAN      NOT NULL DEFAULT TRUE,
    delivery_days   INT          NOT NULL DEFAULT 5
);

-- ═══════════════════════════════════════════════════════════════════════════════
--  END OF SCHEMA
--  Total Tables: 30
--  users, categories, brands, products, product_images,
--  wishlist, cart, addresses, coupons, coupon_usage,
--  orders, order_items, payments, shipments, tracking_history,
--  returns, reviews, notifications, banners, cms_pages,
--  offers, support_tickets, ticket_replies, wallet, wallet_transactions,
--  loyalty_points, loyalty_transactions, search_history, recently_viewed, pincodes
-- ═══════════════════════════════════════════════════════════════════════════════
