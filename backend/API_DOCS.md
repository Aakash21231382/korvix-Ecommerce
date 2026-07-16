# Korvix E-Commerce — API Documentation

**Base URL:** `http://localhost:5000/api`  
**Auth Header:** `Authorization: Bearer <token>`

| Symbol | Meaning |
|--------|---------|
| 🌐 | Public — No auth needed |
| 🔒 | Login required |
| 🏪 | Seller or Admin |
| 👑 | Admin only |

---

## 🔐 AUTH — `/api/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | 🌐 | Register new user / seller |
| POST | `/auth/verify-otp` | 🌐 | Verify email OTP |
| POST | `/auth/resend-otp` | 🌐 | Resend OTP |
| POST | `/auth/login` | 🌐 | Login |
| GET | `/auth/profile` | 🔒 | Get logged-in user profile |
| PUT | `/auth/profile` | 🔒 | Update profile |
| PUT | `/auth/change-password` | 🔒 | Change password |
| POST | `/auth/forgot-password` | 🌐 | Send forgot password OTP |
| POST | `/auth/verify-forgot-otp` | 🌐 | Verify forgot password OTP |
| PUT | `/auth/reset-password` | 🌐 | Reset password with OTP |
| POST | `/auth/logout` | 🔒 | Logout |
| DELETE | `/auth/delete-account` | 🔒 | Delete account |

### POST /auth/register
```json
{
  "name": "Aakash Kumar",
  "email": "aakash@example.com",
  "phone": "9876543210",
  "password": "Aakash@123",
  "role": "user"
}
```
> `role`: `"user"` (default) ya `"seller"` — admin sirf DB se banta hai

### POST /auth/login
```json
{ "email": "aakash@example.com", "password": "Aakash@123" }
```

### POST /auth/verify-otp / resend-otp
```json
{ "email": "aakash@example.com", "otp": "123456" }
```

### PUT /auth/change-password
```json
{ "oldPassword": "Aakash@123", "newPassword": "NewPass@456" }
```

### POST /auth/forgot-password
```json
{ "email": "aakash@example.com" }
```

### PUT /auth/reset-password
```json
{ "email": "aakash@example.com", "otp": "123456", "newPassword": "NewPass@456" }
```

### DELETE /auth/delete-account
```json
{ "password": "Aakash@123" }
```

---

## 📦 PRODUCTS — `/api/products`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/products` | 🌐 | Get all products (with filters) |
| GET | `/products/:id` | 🌐 | Get product by ID |
| POST | `/products` | 🏪 | Create product |
| PUT | `/products/:id` | 🏪 | Update product |
| DELETE | `/products/:id` | 🏪 | Delete product |

### GET /products — Query Params
```
page=1 | limit=10 | search=shirt | category_id=2 | brand=Nike
minPrice=100 | maxPrice=5000 | featured=true | trending=true
newArrival=true | status=active | seller_id=5
sort=latest | price_asc | price_desc | name_asc | name_desc | oldest
```

### POST /products (Create)
```json
{
  "name": "Nike Air Max",
  "short_description": "Premium sports shoe",
  "description": "Full description...",
  "category_id": 1,
  "brand": "Nike",
  "brand_id": 2,
  "sku": "NIKE-AM-001",
  "mrp": 5000,
  "selling_price": 3999,
  "discount": 20,
  "stock": 100,
  "min_stock": 5,
  "thumbnail": "https://image.com/img.jpg",
  "weight": 500,
  "color": "Black",
  "size": "42",
  "warranty": "6 months",
  "return_policy": "7_days_replacement",
  "is_featured": true,
  "is_trending": false,
  "is_new_arrival": true,
  "status": "active",
  "seller_id": null
}
```
> `return_policy`: `7_days_replacement | 7_days_return | 10_days_replacement | no_return | non_returnable`  
> Seller login ke saath create karne pe `seller_id` automatically set hota hai

---

## 🖼️ PRODUCT IMAGES — `/api/products`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/products/:productId/images` | 🌐 | Get product images |
| POST | `/products/:productId/images` | 🏪 | Upload images (form-data) |
| PUT | `/products/:productId/thumbnail` | 🏪 | Set thumbnail |
| PUT | `/products/:productId/images/order` | 🏪 | Reorder images |
| DELETE | `/products/images/:imageId` | 🏪 | Delete image |

```
POST /products/:productId/images — form-data: images[] (max 10 files)
PUT  /products/:productId/thumbnail — { "image_id": 3 }
PUT  /products/:productId/images/order — { "order": [{"id":1,"sort_order":0}] }
```

---

## 🗂️ CATEGORIES — `/api/categories`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/categories` | 🌐 | Get all categories |
| GET | `/categories/:id` | 🌐 | Get category by ID |
| POST | `/categories` | 👑 | Create category |
| PUT | `/categories/:id` | 👑 | Update category |
| DELETE | `/categories/:id` | 👑 | Delete category |

### POST /categories
```json
{
  "name": "Electronics",
  "description": "Electronic items",
  "parent_id": null,
  "status": "active",
  "is_featured": true,
  "sort_order": 1,
  "image": "https://image.com/cat.jpg",
  "meta_title": "Electronics",
  "meta_description": "Buy electronics online"
}
```

---

## 🏷️ BRANDS — `/api/brands`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/brands` | 🌐 | Get all brands |
| GET | `/brands/:id` | 🌐 | Get brand by ID |
| POST | `/brands` | 👑 | Create brand |
| PUT | `/brands/:id` | 👑 | Update brand |
| DELETE | `/brands/:id` | 👑 | Delete brand |

### POST /brands
```json
{ "name": "Nike", "logo": "https://logo.com/nike.png" }
```

---

## ❤️ WISHLIST — `/api/wishlist`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/wishlist/add` | 🔒 | Add to wishlist |
| GET | `/wishlist` | 🔒 | Get wishlist |
| DELETE | `/wishlist/remove/:productId` | 🔒 | Remove item |
| DELETE | `/wishlist/clear` | 🔒 | Clear wishlist |

```json
POST /wishlist/add — { "product_id": 5 }
```

---

## 🛒 CART — `/api/cart`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/cart` | 🔒 | Add to cart |
| GET | `/cart` | 🔒 | Get cart |
| PUT | `/cart/:cartId` | 🔒 | Update quantity |
| DELETE | `/cart/:cartId` | 🔒 | Remove item |
| DELETE | `/cart/clear` | 🔒 | Clear cart |

```json
POST /cart — { "product_id": 5, "quantity": 2 }
PUT  /cart/:cartId — { "quantity": 3 }
```

---

## 📍 ADDRESSES — `/api/addresses`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/addresses` | 🔒 | Add address |
| GET | `/addresses` | 🔒 | Get all addresses |
| GET | `/addresses/:id` | 🔒 | Get address by ID |
| PUT | `/addresses/:id` | 🔒 | Update address |
| PATCH | `/addresses/:id/default` | 🔒 | Set as default |
| DELETE | `/addresses/:id` | 🔒 | Delete address |

### POST /addresses
```json
{
  "full_name": "Aakash Kumar",
  "phone": "9876543210",
  "address_line1": "123, Main Street",
  "address_line2": "Near Park",
  "city": "Delhi",
  "state": "Delhi",
  "pincode": "110001",
  "country": "India",
  "address_type": "home",
  "is_default": true
}
```

---

## 🎟️ COUPONS — `/api/coupons`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/coupons/apply` | 🔒 | Apply coupon to order |
| POST | `/coupons` | 🏪 | Create coupon |
| GET | `/coupons` | 🏪 | Get all coupons |
| PUT | `/coupons/:id` | 🏪 | Update coupon |
| DELETE | `/coupons/:id` | 🏪 | Delete coupon |

### POST /coupons/apply
```json
{ "code": "SAVE50", "order_amount": 2000 }
```
**Response:**
```json
{
  "success": true,
  "data": {
    "coupon_id": 1,
    "code": "SAVE50",
    "discount_type": "percent",
    "discount_value": 10,
    "discount": 200,
    "order_amount": 2000,
    "final_amount": 1800
  }
}
```

### POST /coupons (Create)
```json
{
  "code": "SAVE50",
  "discount_type": "percent",
  "discount_value": 10,
  "min_order_amount": 500,
  "max_discount": 200,
  "usage_limit": 100,
  "expires_at": "2026-12-31"
}
```
> `discount_type`: `"percent"` ya `"flat"`

---

## 📋 ORDERS — `/api/orders`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/orders` | 🔒 | Place order |
| GET | `/orders/my-orders` | 🔒 | Get my orders |
| GET | `/orders/:orderId` | 🔒 | Get order by ID |
| PATCH | `/orders/:orderId/cancel` | 🔒 | Cancel order |
| GET | `/orders/seller-orders` | 🏪 | Get seller's orders |
| PATCH | `/orders/:orderId/seller-status` | 🏪 | Update order status (seller) |
| GET | `/orders` | 👑 | Get all orders |
| PATCH | `/orders/:orderId/status` | 👑 | Update order status (admin) |

### POST /orders (Place)
```json
{
  "address_id": 1,
  "payment_method": "cod",
  "coupon_code": "SAVE50"
}
```
> `payment_method`: `"cod"` ya `"online"`

### GET /orders — Admin Query Params
```
page=1 | limit=10 | status=pending | payment_status=paid
```

### GET /orders/seller-orders — Query Params
```
page=1 | limit=15 | status=pending | confirmed | shipped | delivered | cancelled
```

### PATCH /orders/:orderId/seller-status
```json
{ "order_status": "shipped" }
```
> Seller allowed: `confirmed | shipped | delivered` (only forward transitions)

### PATCH /orders/:orderId/status — Admin
```json
{ "order_status": "delivered", "payment_status": "paid" }
```

---

## 💳 PAYMENTS — `/api/payments`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/payments/create-order` | 🔒 | Create Razorpay order |
| POST | `/payments/verify` | 🔒 | Verify Razorpay payment |
| POST | `/payments/webhook` | 🌐 | Razorpay webhook |
| POST | `/payments/refund` | 👑 | Refund payment |
| GET | `/payments/:orderId` | 🔒 | Get payment details |

### POST /payments/create-order
```json
{ "order_id": 12 }
```

### POST /payments/verify
```json
{
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "sig_xxxxx",
  "order_id": 12
}
```

### POST /payments/refund
```json
{ "order_id": 12, "amount": 500 }
```
> `amount` optional — omit for full refund

---

## 🔄 RETURNS — `/api/returns`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/returns` | 🔒 | Request return |
| GET | `/returns/my` | 🔒 | Get my returns |
| GET | `/returns/seller` | 🏪 | Get seller's returns |
| GET | `/returns/all` | 👑 | Get all returns |
| PATCH | `/returns/:returnId/status` | 👑 | Update return status |

### POST /returns (form-data)
```
reason: "Product is damaged"
description: "The screen is cracked"
order_id: 12
images: [file1, file2]   (optional, max 5)
```

### PATCH /returns/:returnId/status
```json
{
  "status": "approved",
  "admin_note": "Return approved. Pickup scheduled."
}
```
> `status`: `requested | approved | rejected | picked | refunded`

### GET /returns/seller — Query Params
```
page=1 | limit=20 | status=requested | approved | rejected | picked | refunded
```

---

## 🚚 SHIPPING — `/api/shipping`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/shipping/pincode/:pincode` | 🌐 | Check pincode serviceability |
| GET | `/shipping/order/:orderId` | 🔒 | Get shipment details |
| PUT | `/shipping/order/:orderId` | 🏪 | Update shipment |

### PUT /shipping/order/:orderId
```json
{
  "tracking_number": "DTDC123456",
  "courier": "DTDC",
  "status": "in_transit",
  "estimated_delivery": "2026-07-20",
  "location": "Mumbai Hub",
  "message": "Package in transit"
}
```
> `status`: `pending | picked | in_transit | out_for_delivery | delivered`

---

## ⭐ REVIEWS — `/api/reviews`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/reviews` | 🔒 | Add review |
| GET | `/reviews/my` | 🔒 | Get my reviews |
| GET | `/reviews/seller` | 🏪 | Get seller's product reviews |
| GET | `/reviews/product/:productId` | 🌐 | Get product reviews |
| PATCH | `/reviews/:reviewId/helpful` | 🌐 | Mark helpful |
| DELETE | `/reviews/:reviewId` | 🔒 | Delete review |

### POST /reviews
```json
{
  "product_id": 5,
  "order_id": 12,
  "rating": 4,
  "title": "Great product!",
  "comment": "Very satisfied."
}
```
> Only allowed for delivered orders | One review per product per order

### GET /reviews/seller — Query Params
```
page=1 | limit=20 | rating=4
```

### GET /reviews/product/:productId — Query Params
```
page=1 | limit=10 | rating=4 | sort=latest | helpful
```

---

## 🔍 SEARCH — `/api/search`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/search` | 🌐 | Search products |
| GET | `/search/suggestions` | 🌐 | Search suggestions |
| GET | `/search/trending` | 🌐 | Trending searches |
| GET | `/search/history` | 🔒 | Search history |
| DELETE | `/search/history` | 🔒 | Clear history |

### GET /search — Query Params
```
q=nike (required) | page=1 | limit=20 | category_id=2
minPrice=100 | maxPrice=5000 | rating=4 | in_stock=true
sort=relevance | price_asc | price_desc | rating | newest | popularity
```

---

## 🖼️ BANNERS — `/api/banners`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/banners` | 🌐 | Get active banners |
| GET | `/banners/all` | 🏪 | Get all banners |
| POST | `/banners` | 🏪 | Create banner |
| PUT | `/banners/:id` | 🏪 | Update banner |
| DELETE | `/banners/:id` | 🏪 | Delete banner |

### GET /banners — Query Params
```
position=hero | middle | sidebar | popup
```

### POST /banners
```json
{
  "title": "Summer Sale",
  "image_url": "https://image.com/banner.jpg",
  "link": "/products",
  "position": "hero",
  "sort_order": 1,
  "starts_at": "2026-07-01",
  "ends_at": "2026-07-31"
}
```
> `position`: `hero | middle | sidebar | popup`  
> `hero` = top carousel | `middle` = between sections | `sidebar` = beside products | `popup` = on page load

---

## 📄 CMS PAGES — `/api/cms`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/cms` | 🌐 | Get all pages |
| GET | `/cms/:slug` | 🌐 | Get page by slug |
| POST | `/cms` | 👑 | Create page |
| PUT | `/cms/:id` | 👑 | Update page |
| DELETE | `/cms/:id` | 👑 | Delete page |

### POST /cms
```json
{
  "title": "About Us",
  "content": "<h1>About</h1><p>We are...</p>",
  "meta_title": "About Us",
  "meta_desc": "Learn about us"
}
```

---

## 🔔 NOTIFICATIONS — `/api/notifications`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/notifications` | 🔒 | Get notifications |
| PATCH | `/notifications/:id/read` | 🔒 | Mark as read |
| PATCH | `/notifications/read-all` | 🔒 | Mark all as read |
| DELETE | `/notifications/:id` | 🔒 | Delete notification |

### GET /notifications — Query Params
```
page=1 | limit=20 | unread_only=true
```

**Notification Types:** `order | offer | system | payment | review`

---

## 👛 WALLET — `/api/wallet`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/wallet` | 🔒 | Get wallet balance + recent transactions |
| GET | `/wallet/transactions` | 🔒 | Get all transactions |

### GET /wallet/transactions — Query Params
```
page=1 | limit=20
```

---

## 🏆 LOYALTY POINTS — `/api/loyalty`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/loyalty` | 🔒 | Get points balance + history |
| POST | `/loyalty/redeem` | 🔒 | Redeem points |

### POST /loyalty/redeem
```json
{ "points": 100 }
```
> `1 point = ₹0.25 discount` | `₹10 spent = 1 point earned`

---

## 🎧 SUPPORT TICKETS — `/api/support`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/support` | 🔒 | Create ticket |
| GET | `/support/my` | 🔒 | Get my tickets |
| GET | `/support/all` | 👑 | Get all tickets |
| GET | `/support/:id` | 🔒 | Get ticket by ID |
| POST | `/support/:id/reply` | 🔒 | Reply to ticket |
| PATCH | `/support/:id/close` | 🔒 | Close ticket |

### POST /support
```json
{
  "subject": "Order not received",
  "message": "My order #12 has not arrived.",
  "order_id": 12,
  "priority": "high"
}
```
> `priority`: `low | medium | high`

### POST /support/:id/reply
```json
{ "message": "We are looking into this.", "is_admin": false }
```

### GET /support/all — Query Params
```
page=1 | limit=10 | status=open | in_progress | resolved | closed | priority=high
```

---

## ☁️ UPLOAD — `/api/upload`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/upload/single` | 🏪 | Upload single image |
| POST | `/upload/multiple` | 🏪 | Upload multiple images |

```
POST /upload/single   — form-data: image (1 file, max 5MB)
POST /upload/multiple — form-data: images[] (max 10 files, max 5MB each)
Allowed types: JPG, JPEG, PNG, WEBP
```

**Response:**
```json
{
  "success": true,
  "data": { "url": "https://res.cloudinary.com/..." }
}
```

---

## 🛡️ ADMIN — `/api/admin`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/admin/dashboard` | 👑 | Dashboard stats |
| GET | `/admin/reports/sales` | 👑 | Sales report |
| GET | `/admin/users` | 👑 | Get all users |
| PATCH | `/admin/users/:userId/toggle` | 👑 | Toggle user active/inactive |
| GET | `/admin/products/low-stock` | 👑 | Low stock products |
| GET | `/admin/sellers` | 👑 | Get all sellers |
| GET | `/admin/seller/earnings` | 🏪 | Seller earnings stats |
| GET | `/admin/seller/reports` | 🏪 | Seller sales report |

### GET /admin/reports/sales — Query Params
```
from=2026-01-01 | to=2026-07-16 | group_by=day | week | month
```

### GET /admin/seller/earnings — Response
```json
{
  "success": true,
  "data": {
    "total_orders": 45,
    "gross_revenue": 125000,
    "commission_paid": 12500,
    "net_earnings": 112500,
    "this_month_earnings": 35000,
    "today_earnings": 2500,
    "total_products": 12
  }
}
```
> Admin: platform-wide data | Seller: only their own data

### GET /admin/seller/reports — Query Params
```
from=2026-01-01 | to=2026-07-16 | group_by=day | week | month
```

### GET /admin/users — Query Params
```
page=1 | limit=20 | search=aakash | status=active | inactive
```

---

## 📊 Common Response Formats

### Success
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error
```json
{
  "success": false,
  "message": "Error description"
}
```

### Paginated
```json
{
  "success": true,
  "total": 100,
  "currentPage": 1,
  "totalPages": 10,
  "data": []
}
```

---

## 🔑 Auth Header Example
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 📋 Order Status Flow
```
pending → confirmed → shipped → delivered
                              ↘ cancelled (from pending or confirmed only)
```

## 🔄 Return Status Flow
```
requested → approved → picked → refunded
          ↘ rejected
```

## 🚚 Shipment Status Flow
```
pending → picked → in_transit → out_for_delivery → delivered
```
