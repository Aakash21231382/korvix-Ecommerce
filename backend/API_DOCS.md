# E-Commerce API Documentation

**Base URL:** `http://localhost:5000/api`  
**Auth:** `Authorization: Bearer <token>` (header mein bhejo)  
**🔒** = Login required | **👑** = Admin only | **🌐** = Public

---

## 🔐 AUTH — `/api/auth`

### Register
```
POST /api/auth/register
Body (JSON):
{
  "name": "Aakash Kumar",
  "email": "aakash@example.com",
  "phone": "9876543210",
  "password": "Aakash@123"
}
```

### Verify OTP
```
POST /api/auth/verify-otp
Body (JSON):
{
  "email": "aakash@example.com",
  "otp": "123456"
}
```

### Resend OTP
```
POST /api/auth/resend-otp
Body (JSON):
{
  "email": "aakash@example.com"
}
```

### Login
```
POST /api/auth/login
Body (JSON):
{
  "email": "aakash@example.com",
  "password": "Aakash@123"
}
```

### Get Profile 🔒
```
GET /api/auth/profile
```

### Update Profile 🔒
```
PUT /api/auth/profile
Body (JSON):
{
  "name": "Aakash Kumar",
  "phone": "9876543210"
}
```

### Change Password 🔒
```
PUT /api/auth/change-password
Body (JSON):
{
  "oldPassword": "Aakash@123",
  "newPassword": "NewPass@456"
}
```

### Forgot Password
```
POST /api/auth/forgot-password
Body (JSON):
{
  "email": "aakash@example.com"
}
```

### Verify Forgot OTP
```
POST /api/auth/verify-forgot-otp
Body (JSON):
{
  "email": "aakash@example.com",
  "otp": "123456"
}
```

### Reset Password
```
PUT /api/auth/reset-password
Body (JSON):
{
  "email": "aakash@example.com",
  "otp": "123456",
  "newPassword": "NewPass@456"
}
```

### Logout 🔒
```
POST /api/auth/logout
```

### Delete Account 🔒
```
DELETE /api/auth/delete-account
Body (JSON):
{
  "password": "Aakash@123"
}
```

---

## 📦 PRODUCTS — `/api/products`

### Get All Products 🌐
```
GET /api/products
Query Params (all optional):
  page=1
  limit=10
  search=shirt
  category_id=2
  brand=Nike
  minPrice=100
  maxPrice=5000
  featured=true
  trending=true
  newArrival=true
  status=active
  sort=latest | price_asc | price_desc | name_asc | name_desc | oldest
```

### Get Product By ID 🌐
```
GET /api/products/:id
```

### Create Product 👑
```
POST /api/products
Body (JSON):
{
  "name": "Nike Air Max",
  "short_description": "Premium sports shoe",
  "description": "Full description here...",
  "category_id": 1,
  "brand": "Nike",
  "sku": "NIKE-AM-001",
  "barcode": "1234567890",
  "mrp": 5000,
  "selling_price": 3999,
  "discount": 20,
  "stock": 100,
  "min_stock": 5,
  "thumbnail": "https://image-url.com/img.jpg",
  "weight": 500,
  "length": 30,
  "width": 15,
  "height": 10,
  "color": "Black",
  "size": "42",
  "material": "Mesh",
  "warranty": "6 months",
  "meta_title": "Nike Air Max Shoes",
  "meta_description": "Buy Nike Air Max online",
  "keywords": "nike,shoes,sports",
  "is_featured": true,
  "is_trending": false,
  "is_new_arrival": true,
  "status": "active"
}
```

### Update Product 👑
```
PUT /api/products/:id
Body (JSON): (same as create)
```

### Delete Product 👑
```
DELETE /api/products/:id
```

---

## 🖼️ PRODUCT IMAGES — `/api/products`

### Get Product Images 🌐
```
GET /api/products/:productId/images
```

### Add Product Images 👑
```
POST /api/products/:productId/images
Body (form-data):
  images: [file1, file2, ...]   (max 10 files)
```

### Set Thumbnail 👑
```
PUT /api/products/:productId/thumbnail
Body (JSON):
{
  "image_id": 3
}
```

### Update Image Order 👑
```
PUT /api/products/:productId/images/order
Body (JSON):
{
  "order": [
    { "id": 1, "sort_order": 0 },
    { "id": 2, "sort_order": 1 }
  ]
}
```

### Delete Product Image 👑
```
DELETE /api/products/images/:imageId
```

---

## 🗂️ CATEGORIES — `/api/categories`

### Get All Categories 🌐
```
GET /api/categories
Query Params (optional):
  page=1
  limit=10
  search=electronics
  status=active
  sort=ASC | DESC
```

### Get Category By ID 🌐
```
GET /api/categories/:id
```

### Create Category 👑
```
POST /api/categories
Body (JSON):
{
  "name": "Electronics",
  "description": "Electronic items",
  "parent_id": null,
  "status": "active",
  "is_featured": true,
  "sort_order": 1,
  "meta_title": "Electronics",
  "meta_description": "Buy electronics online"
}
```

### Update Category 👑
```
PUT /api/categories/:id
Body (JSON): (same as create)
```

### Delete Category 👑
```
DELETE /api/categories/:id
```

---

## 🏷️ BRANDS — `/api/brands`

### Get All Brands 🌐
```
GET /api/brands
Query Params (optional):
  page=1
  limit=10
  search=nike
  status=active
  sort=latest | oldest | a-z | z-a
```

### Get Brand By ID 🌐
```
GET /api/brands/:id
```

### Create Brand 👑
```
POST /api/brands
Body (JSON):
{
  "name": "Nike",
  "logo": "https://logo-url.com/nike.png",
  "description": "Just Do It",
  "website": "https://nike.com",
  "status": "active"
}
```

### Update Brand 👑
```
PUT /api/brands/:id
Body (JSON): (same as create, all optional)
```

### Delete Brand 👑
```
DELETE /api/brands/:id
```

---

## ❤️ WISHLIST — `/api/wishlist`

### Add to Wishlist 🔒
```
POST /api/wishlist/add
Body (JSON):
{
  "product_id": 5
}
```

### Get Wishlist 🔒
```
GET /api/wishlist
```

### Remove from Wishlist 🔒
```
DELETE /api/wishlist/remove/:productId
```

### Clear Wishlist 🔒
```
DELETE /api/wishlist/clear
```

---

## 🛒 CART — `/api/cart`

### Add to Cart 🔒
```
POST /api/cart
Body (JSON):
{
  "product_id": 5,
  "quantity": 2
}
```

### Get Cart 🔒
```
GET /api/cart
```

### Update Cart Item 🔒
```
PUT /api/cart/:cartId
Body (JSON):
{
  "quantity": 3
}
```

### Remove Cart Item 🔒
```
DELETE /api/cart/:cartId
```

### Clear Cart 🔒
```
DELETE /api/cart/clear
```

---

## 📍 ADDRESSES — `/api/addresses`

### Add Address 🔒
```
POST /api/addresses
Body (JSON):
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

### Get All Addresses 🔒
```
GET /api/addresses
```

### Get Address By ID 🔒
```
GET /api/addresses/:id
```

### Update Address 🔒
```
PUT /api/addresses/:id
Body (JSON): (same as add)
```

### Set Default Address 🔒
```
PATCH /api/addresses/:id/default
```

### Delete Address 🔒
```
DELETE /api/addresses/:id
```

---

## 🎟️ COUPONS — `/api/coupons`

### Apply Coupon 🔒
```
POST /api/coupons/apply
Body (JSON):
{
  "code": "SAVE50",
  "order_amount": 2000
}
```

### Create Coupon 👑
```
POST /api/coupons
Body (JSON):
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

### Get All Coupons 👑
```
GET /api/coupons
```

### Update Coupon 👑
```
PUT /api/coupons/:id
Body (JSON):
{
  "discount_type": "flat",
  "discount_value": 50,
  "min_order_amount": 300,
  "max_discount": null,
  "usage_limit": 200,
  "expires_at": "2027-01-01",
  "is_active": true
}
```

### Delete Coupon 👑
```
DELETE /api/coupons/:id
```

---

## 📋 ORDERS — `/api/orders`

### Place Order 🔒
```
POST /api/orders
Body (JSON):
{
  "address_id": 1,
  "payment_method": "cod",
  "coupon_id": null
}
```
> `payment_method`: `"cod"` ya `"online"`

### Get My Orders 🔒
```
GET /api/orders/my-orders
Query Params (optional):
  page=1
  limit=10
  status=pending | confirmed | shipped | delivered | cancelled
```

### Get Order By ID 🔒
```
GET /api/orders/:orderId
```

### Cancel Order 🔒
```
PATCH /api/orders/:orderId/cancel
```

### Get All Orders 👑
```
GET /api/orders
Query Params (optional):
  page=1
  limit=10
  status=pending
  payment_status=paid | pending | failed | refunded
```

### Update Order Status 👑
```
PATCH /api/orders/:orderId/status
Body (JSON):
{
  "order_status": "shipped",
  "payment_status": "paid"
}
```
> `order_status`: `pending | confirmed | shipped | delivered | cancelled`  
> `payment_status`: `pending | paid | failed | refunded`

---

## 💳 PAYMENTS — `/api/payments`

### Create Razorpay Order 🔒
```
POST /api/payments/create-order
Body (JSON):
{
  "order_id": 12
}
```

### Verify Payment 🔒
```
POST /api/payments/verify
Body (JSON):
{
  "razorpay_order_id": "order_xxxxx",
  "razorpay_payment_id": "pay_xxxxx",
  "razorpay_signature": "signature_string",
  "order_id": 12
}
```

### Razorpay Webhook 🌐
```
POST /api/payments/webhook
Body: (Razorpay automatically sends this)
```

### Refund Payment 👑
```
POST /api/payments/refund
Body (JSON):
{
  "order_id": 12,
  "amount": 500
}
```
> `amount` is optional — agar nahi bheja toh full refund

### Get Payment Details 🔒
```
GET /api/payments/:orderId
```

---

## 🔄 RETURNS — `/api/returns`

### Request Return 🔒
```
POST /api/returns
Body (JSON):
{
  "order_id": 12,
  "reason": "Product is damaged"
}
```

### Get My Returns 🔒
```
GET /api/returns/my
```

### Get All Returns 👑
```
GET /api/returns/all
Query Params (optional):
  page=1
  limit=10
  status=pending | approved | rejected | refunded
```

### Update Return Status 👑
```
PATCH /api/returns/:returnId/status
Body (JSON):
{
  "status": "approved",
  "admin_note": "Return approved. Pickup scheduled."
}
```
> `status`: `pending | approved | rejected | refunded`

---

## 🚚 SHIPPING — `/api/shipping`

### Check Pincode Serviceability 🌐
```
GET /api/shipping/pincode/:pincode
Example: GET /api/shipping/pincode/110001
```

### Get Shipment Details 🔒
```
GET /api/shipping/order/:orderId
```

### Update Shipment 👑
```
PUT /api/shipping/order/:orderId
Body (JSON):
{
  "tracking_number": "DTDC123456",
  "courier": "DTDC",
  "status": "in_transit",
  "estimated_delivery": "2026-07-15",
  "location": "Mumbai Hub",
  "message": "Package in transit"
}
```
> `status`: `pending | picked | in_transit | out_for_delivery | delivered`

---

## ⭐ REVIEWS — `/api/reviews`

### Add Review 🔒
```
POST /api/reviews
Body (JSON):
{
  "product_id": 5,
  "order_id": 12,
  "rating": 4,
  "title": "Great product!",
  "comment": "Very satisfied with this purchase."
}
```

### Get Product Reviews 🌐
```
GET /api/reviews/product/:productId
Query Params (optional):
  page=1
  limit=10
  rating=4
  sort=latest | helpful
```

### Get My Reviews 🔒
```
GET /api/reviews/my
```

### Mark Review Helpful 🌐
```
PATCH /api/reviews/:reviewId/helpful
```

### Delete Review 🔒
```
DELETE /api/reviews/:reviewId
```

---

## 🔍 SEARCH — `/api/search`

### Search Products 🌐
```
GET /api/search?q=nike
Query Params:
  q=nike                (required)
  page=1
  limit=20
  category_id=2
  brand_id=3
  minPrice=100
  maxPrice=5000
  rating=4
  sort=relevance | price_asc | price_desc | rating | newest | popularity
  in_stock=true
```

### Search Suggestions 🌐
```
GET /api/search/suggestions?q=ni
```

### Trending Searches 🌐
```
GET /api/search/trending
```

### Search History 🔒
```
GET /api/search/history
```

### Clear Search History 🔒
```
DELETE /api/search/history
```

---

## 🖼️ BANNERS — `/api/banners`

### Get Active Banners 🌐
```
GET /api/banners
Query Params (optional):
  position=hero | sidebar | popup
```

### Get All Banners 👑
```
GET /api/banners/all
```

### Create Banner 👑
```
POST /api/banners
Body (JSON):
{
  "title": "Summer Sale",
  "image_url": "https://image-url.com/banner.jpg",
  "link": "/sale",
  "position": "hero",
  "sort_order": 1,
  "starts_at": "2026-07-01",
  "ends_at": "2026-07-31"
}
```

### Update Banner 👑
```
PUT /api/banners/:id
Body (JSON):
{
  "title": "Updated Sale",
  "image_url": "https://image-url.com/banner2.jpg",
  "link": "/new-sale",
  "position": "hero",
  "sort_order": 0,
  "is_active": true,
  "starts_at": "2026-07-01",
  "ends_at": "2026-08-31"
}
```

### Delete Banner 👑
```
DELETE /api/banners/:id
```

---

## 📄 CMS PAGES — `/api/cms`

### Get All Pages 🌐
```
GET /api/cms
```

### Get Page By Slug 🌐
```
GET /api/cms/:slug
Example: GET /api/cms/about-us
```

### Create Page 👑
```
POST /api/cms
Body (JSON):
{
  "title": "About Us",
  "content": "<h1>About Us</h1><p>We are...</p>",
  "meta_title": "About Us - E-Commerce",
  "meta_desc": "Learn more about us"
}
```

### Update Page 👑
```
PUT /api/cms/:id
Body (JSON):
{
  "title": "About Us",
  "content": "<h1>Updated content</h1>",
  "meta_title": "About Us",
  "meta_desc": "Updated meta",
  "is_active": true
}
```

### Delete Page 👑
```
DELETE /api/cms/:id
```

---

## 🔔 NOTIFICATIONS — `/api/notifications`

### Get Notifications 🔒
```
GET /api/notifications
Query Params (optional):
  page=1
  limit=20
  unread_only=true
```

### Mark as Read 🔒
```
PATCH /api/notifications/:id/read
```

### Mark All as Read 🔒
```
PATCH /api/notifications/read-all
```

### Delete Notification 🔒
```
DELETE /api/notifications/:id
```

---

## 👛 WALLET — `/api/wallet`

### Get Wallet Balance & Transactions 🔒
```
GET /api/wallet
```

### Get All Transactions 🔒
```
GET /api/wallet/transactions
Query Params (optional):
  page=1
  limit=20
```

---

## 🏆 LOYALTY POINTS — `/api/loyalty`

### Get Loyalty Points 🔒
```
GET /api/loyalty
```

### Redeem Points 🔒
```
POST /api/loyalty/redeem
Body (JSON):
{
  "points": 100
}
```
> 1 point = ₹0.25 discount | ₹10 spent = 1 point earned

---

## 🎧 SUPPORT TICKETS — `/api/support`

### Create Ticket 🔒
```
POST /api/support
Body (JSON):
{
  "subject": "Order not received",
  "message": "My order #12 has not arrived yet.",
  "order_id": 12,
  "priority": "high"
}
```
> `priority`: `low | medium | high`

### Get My Tickets 🔒
```
GET /api/support/my
```

### Get All Tickets 👑
```
GET /api/support/all
Query Params (optional):
  page=1
  limit=10
  status=open | in_progress | closed
  priority=low | medium | high
```

### Get Ticket By ID 🔒
```
GET /api/support/:id
```

### Reply to Ticket 🔒
```
POST /api/support/:id/reply
Body (JSON):
{
  "message": "We are looking into this.",
  "is_admin": false
}
```

### Close Ticket 🔒
```
PATCH /api/support/:id/close
```

---

## ☁️ UPLOAD — `/api/upload`

### Upload Single Image 👑
```
POST /api/upload/single
Body (form-data):
  image: <file>
```

### Upload Multiple Images 👑
```
POST /api/upload/multiple
Body (form-data):
  images: [file1, file2, ...]   (max 10)
```

---

## 🛡️ ADMIN — `/api/admin`

### Dashboard Stats 👑
```
GET /api/admin/dashboard
```

### Sales Report 👑
```
GET /api/admin/reports/sales
Query Params (optional):
  from=2026-01-01
  to=2026-07-11
  group_by=day | week | month
```

### Get All Users 👑
```
GET /api/admin/users
Query Params (optional):
  page=1
  limit=20
  search=aakash
  status=active | inactive
```

### Toggle User Status 👑
```
PATCH /api/admin/users/:userId/toggle
```

### Low Stock Products 👑
```
GET /api/admin/products/low-stock
```

---

## 📝 Quick Reference

| Symbol | Meaning |
|--------|---------|
| 🌐 | Public — No auth needed |
| 🔒 | Login required — `Authorization: Bearer <token>` |
| 👑 | Admin only — Login + `role = admin` |

### Auth Header Example
```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Common Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Error description"
}
```
