# 🛒 E-Commerce API Documentation
### Amazon / Flipkart Style — Full Stack Backend

---

## 🚀 Base URL
```
http://localhost:5000
```

## 🔐 Authentication
Protected routes ke liye login ke baad mila **token** header mein daalo:
```
Authorization: Bearer <your_token_here>
```

## 📋 Content-Type
```
Content-Type: application/json
```

---

# 👤 AUTH MODULE — `/api/auth`

---

## 1. Register
```
POST /api/auth/register
```
**Body:**
```json
{
  "name": "Aakash Kumar",
  "email": "aakash@gmail.com",
  "phone": "9812345678",
  "password": "Test@1234"
}
```
**Response `201`:**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email with the OTP sent."
}
```

---

## 2. Verify OTP
```
POST /api/auth/verify-otp
```
**Body:**
```json
{
  "email": "aakash@gmail.com",
  "otp": "123456"
}
```
**Response `200`:**
```json
{
  "success": true,
  "message": "Email verified successfully"
}
```

---

## 3. Resend OTP
```
POST /api/auth/resend-otp
```
**Body:**
```json
{
  "email": "aakash@gmail.com"
}
```

---

## 4. Login
```
POST /api/auth/login
```
**Body:**
```json
{
  "email": "aakash@gmail.com",
  "password": "Test@1234"
}
```
**Response `200`:**
```json
{
  "success": true,
  "message": "Login Successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Aakash Kumar",
    "email": "aakash@gmail.com",
    "role": "user"
  }
}
```

---

## 5. Get Profile 🔒
```
GET /api/auth/profile
```
**Headers:** `Authorization: Bearer <token>`

---

## 6. Update Profile 🔒
```
PUT /api/auth/profile
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "name": "New Name",
  "phone": "9876543210"
}
```

---

## 7. Change Password 🔒
```
PUT /api/auth/change-password
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "oldPassword": "Test@1234",
  "newPassword": "NewPass@5678"
}
```

---

## 8. Forgot Password
```
POST /api/auth/forgot-password
```
**Body:**
```json
{
  "email": "aakash@gmail.com"
}
```

---

## 9. Verify Forgot OTP
```
POST /api/auth/verify-forgot-otp
```
**Body:**
```json
{
  "email": "aakash@gmail.com",
  "otp": "123456"
}
```

---

## 10. Reset Password
```
PUT /api/auth/reset-password
```
**Body:**
```json
{
  "email": "aakash@gmail.com",
  "otp": "123456",
  "newPassword": "NewPass@5678"
}
```

---

## 11. Logout 🔒
```
POST /api/auth/logout
```
**Headers:** `Authorization: Bearer <token>`

---

## 12. Delete Account 🔒
```
DELETE /api/auth/delete-account
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "password": "Test@1234"
}
```

---

# 🏷️ CATEGORY MODULE — `/api/categories`

---

## 13. Create Category
```
POST /api/categories
```
**Body:**
```json
{
  "name": "Electronics",
  "description": "All electronic items",
  "parent_id": null,
  "status": "active",
  "is_featured": true,
  "sort_order": 1,
  "meta_title": "Electronics",
  "meta_description": "Buy electronics online"
}
```
> `description`, `parent_id`, `status`, `is_featured`, `sort_order`, `meta_title`, `meta_description` — optional

---

## 14. Get All Categories
```
GET /api/categories
```
**Query Params (optional):**
```
?page=1&limit=10&search=electronics&status=active&sort=DESC
```

---

## 15. Get Category By ID
```
GET /api/categories/:id
```
Example: `GET /api/categories/1`

---

## 16. Update Category
```
PUT /api/categories/:id
```
**Body:** Same as Create Category

---

## 17. Delete Category
```
DELETE /api/categories/:id
```

---

# 🏢 BRAND MODULE — `/api/brands`

---

## 18. Create Brand
```
POST /api/brands
```
**Body:**
```json
{
  "name": "Samsung",
  "logo": "https://example.com/logo.png"
}
```

---

## 19. Get All Brands
```
GET /api/brands
```

---

## 20. Get Brand By ID
```
GET /api/brands/:id
```

---

## 21. Update Brand
```
PUT /api/brands/:id
```
**Body:**
```json
{
  "name": "Samsung Updated",
  "logo": "https://example.com/new-logo.png",
  "is_active": true
}
```

---

## 22. Delete Brand
```
DELETE /api/brands/:id
```

---

# 📦 PRODUCT MODULE — `/api/products`

---

## 23. Create Product
```
POST /api/products
```
**Body:**
```json
{
  "name": "iPhone 15 Pro",
  "short_description": "Latest Apple iPhone",
  "description": "Full detailed description here...",
  "category_id": 1,
  "brand_id": 1,
  "sku": "APPL-IPH15PRO",
  "mrp": 134900,
  "selling_price": 129900,
  "discount": 3.7,
  "stock": 50,
  "min_stock": 5,
  "thumbnail": "https://res.cloudinary.com/...",
  "weight": 0.187,
  "color": "Black Titanium",
  "warranty": "1 Year Apple Warranty",
  "is_featured": true,
  "is_trending": false,
  "is_new_arrival": true,
  "status": "active",
  "meta_title": "Buy iPhone 15 Pro",
  "keywords": "iphone, apple, smartphone"
}
```
> Required: `name`, `category_id`, `mrp`, `selling_price`

---

## 24. Get All Products
```
GET /api/products
```
**Query Params (optional):**
```
?page=1&limit=10&search=iphone&category_id=1&brand=Apple
&minPrice=1000&maxPrice=150000&featured=true&trending=true
&newArrival=true&status=active&sort=latest
```
> `sort` values: `latest`, `oldest`, `price_asc`, `price_desc`, `name_asc`, `name_desc`

---

## 25. Get Product By ID
```
GET /api/products/:id
```

---

## 26. Update Product
```
PUT /api/products/:id
```
**Body:** Same as Create Product

---

## 27. Delete Product
```
DELETE /api/products/:id
```

---

# 🖼️ PRODUCT IMAGES — `/api/products`

---

## 28. Add Product Images
```
POST /api/products/:productId/images
```
**Body:** `form-data`
| Key | Type | Value |
|-----|------|-------|
| images | File | Select multiple images (max 10) |

---

## 29. Get Product Images
```
GET /api/products/:productId/images
```

---

## 30. Set Thumbnail
```
PUT /api/products/:productId/thumbnail
```
**Body:**
```json
{
  "image_id": 3
}
```

---

## 31. Update Image Order
```
PUT /api/products/:productId/images/order
```
**Body:**
```json
{
  "order": [3, 1, 2]
}
```

---

## 32. Delete Product Image
```
DELETE /api/products/images/:imageId
```

---

# 📤 UPLOAD MODULE — `/api/upload`

---

## 33. Upload Single Image
```
POST /api/upload/single
```
**Body:** `form-data`
| Key | Type |
|-----|------|
| image | File |

**Response:**
```json
{
  "success": true,
  "url": "https://res.cloudinary.com/...",
  "public_id": "uploads/abc123"
}
```

---

## 34. Upload Multiple Images
```
POST /api/upload/multiple
```
**Body:** `form-data`
| Key | Type |
|-----|------|
| images | File (multiple, max 10) |

---

# ❤️ WISHLIST MODULE — `/api/wishlist` 🔒

---

## 35. Add to Wishlist
```
POST /api/wishlist/add
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "product_id": 1
}
```

---

## 36. Get My Wishlist
```
GET /api/wishlist
```
**Headers:** `Authorization: Bearer <token>`

---

## 37. Remove from Wishlist
```
DELETE /api/wishlist/remove/:productId
```
**Headers:** `Authorization: Bearer <token>`

Example: `DELETE /api/wishlist/remove/1`

---

## 38. Clear Wishlist
```
DELETE /api/wishlist/clear
```
**Headers:** `Authorization: Bearer <token>`

---

# 🛒 CART MODULE — `/api/cart` 🔒

---

## 39. Add to Cart
```
POST /api/cart
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "product_id": 1,
  "quantity": 2
}
```

---

## 40. Get Cart
```
GET /api/cart
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "count": 2,
  "total": 259800,
  "data": [
    {
      "cart_id": 1,
      "product_id": 1,
      "name": "iPhone 15 Pro",
      "selling_price": 129900,
      "quantity": 2,
      "subtotal": 259800,
      "thumbnail": "https://..."
    }
  ]
}
```

---

## 41. Update Cart Item Quantity
```
PUT /api/cart/:cartId
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "quantity": 3
}
```

---

## 42. Remove Cart Item
```
DELETE /api/cart/:cartId
```
**Headers:** `Authorization: Bearer <token>`

---

## 43. Clear Cart
```
DELETE /api/cart/clear
```
**Headers:** `Authorization: Bearer <token>`

---

# 📍 ADDRESS MODULE — `/api/addresses` 🔒

---

## 44. Add Address
```
POST /api/addresses
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "full_name": "Aakash Kumar",
  "phone": "9812345678",
  "address_line1": "House No. 123, Street 4",
  "address_line2": "Near City Mall",
  "city": "Delhi",
  "state": "Delhi",
  "pincode": "110001",
  "country": "India",
  "address_type": "home",
  "is_default": true
}
```
> `address_line2`, `country`, `address_type`, `is_default` — optional
> `address_type`: `home` | `work` | `other`

---

## 45. Get All Addresses
```
GET /api/addresses
```
**Headers:** `Authorization: Bearer <token>`

---

## 46. Get Address By ID
```
GET /api/addresses/:id
```
**Headers:** `Authorization: Bearer <token>`

---

## 47. Update Address
```
PUT /api/addresses/:id
```
**Headers:** `Authorization: Bearer <token>`

**Body:** Same as Add Address

---

## 48. Set Default Address
```
PATCH /api/addresses/:id/default
```
**Headers:** `Authorization: Bearer <token>`

---

## 49. Delete Address
```
DELETE /api/addresses/:id
```
**Headers:** `Authorization: Bearer <token>`

---

# 🎟️ COUPON MODULE — `/api/coupons` 🔒

---

## 50. Create Coupon (Admin)
```
POST /api/coupons
```
**Headers:** `Authorization: Bearer <token>`

**Body — Flat Discount:**
```json
{
  "code": "SAVE100",
  "discount_type": "flat",
  "discount_value": 100,
  "min_order_amount": 500,
  "usage_limit": 50,
  "expires_at": "2026-12-31T23:59:59"
}
```
**Body — Percent Discount:**
```json
{
  "code": "GET20",
  "discount_type": "percent",
  "discount_value": 20,
  "min_order_amount": 300,
  "max_discount": 200,
  "usage_limit": 100,
  "expires_at": "2026-12-31T23:59:59"
}
```
> `min_order_amount`, `max_discount`, `usage_limit`, `expires_at` — optional

---

## 51. Get All Coupons
```
GET /api/coupons
```
**Headers:** `Authorization: Bearer <token>`

---

## 52. Apply Coupon (Check Discount)
```
POST /api/coupons/apply
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "code": "SAVE100",
  "order_amount": 1500
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "coupon_id": 1,
    "code": "SAVE100",
    "discount": 100,
    "order_amount": 1500,
    "final_amount": 1400
  }
}
```

---

## 53. Update Coupon (Admin)
```
PUT /api/coupons/:id
```
**Body:**
```json
{
  "discount_type": "flat",
  "discount_value": 150,
  "min_order_amount": 600,
  "usage_limit": 30,
  "expires_at": "2026-06-30T23:59:59",
  "is_active": true
}
```

---

## 54. Delete Coupon (Admin)
```
DELETE /api/coupons/:id
```

---

# 📦 ORDER MODULE — `/api/orders` 🔒

---

## 55. Place Order
```
POST /api/orders
```
**Headers:** `Authorization: Bearer <token>`

**Body — Without Coupon:**
```json
{
  "address_id": 1,
  "payment_method": "cod"
}
```
**Body — With Coupon:**
```json
{
  "address_id": 1,
  "payment_method": "online",
  "coupon_id": 1
}
```
> `payment_method`: `cod` | `online`
> Cart automatically clear hoga order place hone ke baad

**Response:**
```json
{
  "success": true,
  "message": "Order placed successfully",
  "data": {
    "order_id": 1,
    "total_amount": 1500,
    "discount_amount": 100,
    "final_amount": 1400,
    "payment_method": "online",
    "status": "pending"
  }
}
```

---

## 56. Get My Orders
```
GET /api/orders/my-orders
```
**Headers:** `Authorization: Bearer <token>`

**Query Params (optional):**
```
?page=1&limit=10&status=pending
```
> `status`: `pending` | `confirmed` | `shipped` | `delivered` | `cancelled`

---

## 57. Get Order Details
```
GET /api/orders/:orderId
```
**Headers:** `Authorization: Bearer <token>`

---

## 58. Cancel Order
```
PATCH /api/orders/:orderId/cancel
```
**Headers:** `Authorization: Bearer <token>`

> Sirf `pending` ya `confirmed` orders cancel ho sakte hain

---

## 59. Update Order Status (Admin)
```
PATCH /api/orders/:orderId/status
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "order_status": "shipped",
  "payment_status": "paid"
}
```
> `order_status`: `pending` → `confirmed` → `shipped` → `delivered` → `cancelled`
> `payment_status`: `pending` | `paid` | `failed` | `refunded`

---

## 60. Get All Orders (Admin)
```
GET /api/orders
```
**Headers:** `Authorization: Bearer <token>`

**Query Params (optional):**
```
?page=1&limit=10&status=pending&payment_status=paid
```

---

# 💳 PAYMENT MODULE — `/api/payments` 🔒

---

## 61. Create Razorpay Order
```
POST /api/payments/create-order
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "order_id": 1
}
```
**Response:**
```json
{
  "success": true,
  "data": {
    "razorpay_order_id": "order_XXXXXXXXXX",
    "amount": 140000,
    "currency": "INR",
    "key_id": "rzp_test_XXXXXXXXXX",
    "order_id": 1,
    "user_name": "Aakash Kumar",
    "user_email": "aakash@gmail.com",
    "user_phone": "9812345678"
  }
}
```

---

## 62. Verify Payment
```
POST /api/payments/verify
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "razorpay_order_id": "order_XXXXXXXXXX",
  "razorpay_payment_id": "pay_XXXXXXXXXX",
  "razorpay_signature": "signature_here",
  "order_id": 1
}
```

---

## 63. Get Payment Details
```
GET /api/payments/:orderId
```
**Headers:** `Authorization: Bearer <token>`

---

## 64. Refund Payment (Admin)
```
POST /api/payments/refund
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "order_id": 1,
  "amount": 1400
}
```
> `amount` optional — nahi diya to full refund hoga

---

## 65. Razorpay Webhook
```
POST /api/payments/webhook
```
> Razorpay dashboard mein ye URL add karo — No auth required
> Razorpay automatically call karta hai

---

# 🚚 SHIPPING MODULE — `/api/shipping`

---

## 66. Check Pincode Serviceability
```
GET /api/shipping/pincode/:pincode
```
Example: `GET /api/shipping/pincode/110001`

**Response:**
```json
{
  "success": true,
  "serviceable": true,
  "city": "New Delhi",
  "state": "Delhi",
  "delivery_days": 3,
  "message": "Delivery available in 3 days"
}
```

---

## 67. Get Order Shipment & Tracking 🔒
```
GET /api/shipping/order/:orderId
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "order_id": 1,
    "tracking_number": "DTDC123456789",
    "courier": "DTDC",
    "status": "in_transit",
    "estimated_delivery": "2026-07-15",
    "tracking": [
      { "status": "picked", "message": "Order picked up", "location": "Delhi", "created_at": "..." },
      { "status": "in_transit", "message": "In transit to Mumbai", "location": "Agra", "created_at": "..." }
    ]
  }
}
```

---

## 68. Update Shipment (Admin) 🔒
```
PUT /api/shipping/order/:orderId
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "tracking_number": "DTDC123456789",
  "courier": "DTDC",
  "status": "in_transit",
  "estimated_delivery": "2026-07-15",
  "location": "Agra Hub",
  "message": "Package in transit"
}
```
> `status`: `pending` | `picked` | `in_transit` | `out_for_delivery` | `delivered` | `failed`

---

# 🔄 RETURNS MODULE — `/api/returns` 🔒

---

## 69. Request Return
```
POST /api/returns
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "order_id": 1,
  "reason": "Product is defective. Screen has dead pixels."
}
```
> Sirf delivered orders return ho sakte hain (7 days window)

---

## 70. Get My Returns
```
GET /api/returns/my
```
**Headers:** `Authorization: Bearer <token>`

---

## 71. Get All Returns (Admin)
```
GET /api/returns/all
```
**Headers:** `Authorization: Bearer <token>`

**Query Params:** `?page=1&limit=10&status=requested`

---

## 72. Update Return Status (Admin)
```
PATCH /api/returns/:returnId/status
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "status": "approved",
  "admin_note": "Return approved. Pickup scheduled."
}
```
> `status`: `requested` → `approved` → `picked` → `refunded` | `rejected`
> Status `refunded` set karne par Razorpay auto-refund hoga

---

# ⭐ REVIEWS MODULE — `/api/reviews`

---

## 73. Add Review 🔒
```
POST /api/reviews
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "product_id": 1,
  "order_id": 1,
  "rating": 5,
  "title": "Excellent product!",
  "comment": "Very happy with the purchase. Fast delivery and great quality."
}
```
> Sirf delivered orders ke products review ho sakte hain

---

## 74. Get Product Reviews
```
GET /api/reviews/product/:productId
```
**Query Params (optional):**
```
?page=1&limit=10&rating=5&sort=latest
```
> `sort`: `latest` | `helpful`

**Response:**
```json
{
  "success": true,
  "summary": {
    "avg_rating": 4.5,
    "total": 120,
    "five_star": 80,
    "four_star": 25,
    "three_star": 10,
    "two_star": 3,
    "one_star": 2
  },
  "data": [...]
}
```

---

## 75. Get My Reviews 🔒
```
GET /api/reviews/my
```
**Headers:** `Authorization: Bearer <token>`

---

## 76. Mark Review Helpful
```
PATCH /api/reviews/:reviewId/helpful
```

---

## 77. Delete My Review 🔒
```
DELETE /api/reviews/:reviewId
```
**Headers:** `Authorization: Bearer <token>`

---

# 🔔 NOTIFICATIONS MODULE — `/api/notifications` 🔒

---

## 78. Get Notifications
```
GET /api/notifications
```
**Headers:** `Authorization: Bearer <token>`

**Query Params (optional):**
```
?page=1&limit=20&unread_only=true
```
**Response:**
```json
{
  "success": true,
  "unread_count": 3,
  "data": [
    {
      "id": 1,
      "title": "Order Confirmed",
      "message": "Your order #5 has been confirmed.",
      "type": "order",
      "is_read": false,
      "created_at": "2026-07-08T10:00:00"
    }
  ]
}
```

---

## 79. Mark Notification as Read
```
PATCH /api/notifications/:id/read
```
**Headers:** `Authorization: Bearer <token>`

---

## 80. Mark All as Read
```
PATCH /api/notifications/read-all
```
**Headers:** `Authorization: Bearer <token>`

---

## 81. Delete Notification
```
DELETE /api/notifications/:id
```
**Headers:** `Authorization: Bearer <token>`

---

# 🔍 SEARCH MODULE — `/api/search`

---

## 82. Search Products
```
GET /api/search
```
**Query Params:**
```
?q=iphone&page=1&limit=20&category_id=1&brand_id=1
&minPrice=1000&maxPrice=150000&rating=4&sort=relevance&in_stock=true
```
> `sort`: `relevance` | `price_asc` | `price_desc` | `rating` | `newest` | `popularity`

---

## 83. Search Suggestions (Autocomplete)
```
GET /api/search/suggestions?q=iph
```
**Response:**
```json
{
  "success": true,
  "data": {
    "products": ["iPhone 15", "iPhone 14"],
    "categories": ["iPhones"],
    "brands": ["Apple"]
  }
}
```

---

## 84. Trending Searches
```
GET /api/search/trending
```

---

## 85. Search History 🔒
```
GET /api/search/history
```
**Headers:** `Authorization: Bearer <token>`

---

## 86. Clear Search History 🔒
```
DELETE /api/search/history
```
**Headers:** `Authorization: Bearer <token>`

---

# 🖼️ BANNER MODULE — `/api/banners`

---

## 87. Get Active Banners (Public)
```
GET /api/banners
```
**Query Params (optional):**
```
?position=hero
```
> `position`: `hero` | `middle` | `sidebar` | `popup`

---

## 88. Get All Banners (Admin) 🔒
```
GET /api/banners/all
```
**Headers:** `Authorization: Bearer <token>`

---

## 89. Create Banner (Admin) 🔒
```
POST /api/banners
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "title": "Summer Sale",
  "image_url": "https://res.cloudinary.com/.../banner.jpg",
  "link": "/products?category_id=1",
  "position": "hero",
  "sort_order": 1,
  "is_active": true,
  "starts_at": "2026-07-01T00:00:00",
  "ends_at": "2026-07-31T23:59:59"
}
```
> `link`, `sort_order`, `starts_at`, `ends_at` — optional

---

## 90. Update Banner (Admin) 🔒
```
PUT /api/banners/:id
```
**Headers:** `Authorization: Bearer <token>`

**Body:** Same as Create Banner + `is_active: true/false`

---

## 91. Delete Banner (Admin) 🔒
```
DELETE /api/banners/:id
```
**Headers:** `Authorization: Bearer <token>`

---

# 📄 CMS PAGES MODULE — `/api/cms`

---

## 92. Get All Pages (Public)
```
GET /api/cms
```

---

## 93. Get Page by Slug (Public)
```
GET /api/cms/:slug
```
Example: `GET /api/cms/about-us`

---

## 94. Create Page (Admin) 🔒
```
POST /api/cms
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "title": "About Us",
  "content": "<h1>About Our Company</h1><p>We are...</p>",
  "meta_title": "About Us - MyShop",
  "meta_desc": "Learn more about our company"
}
```

---

## 95. Update Page (Admin) 🔒
```
PUT /api/cms/:id
```
**Body:**
```json
{
  "title": "About Us Updated",
  "content": "<h1>Updated Content</h1>",
  "is_active": true
}
```

---

## 96. Delete Page (Admin) 🔒
```
DELETE /api/cms/:id
```

---

# 💰 WALLET MODULE — `/api/wallet` 🔒

---

## 97. Get Wallet Balance & Transactions
```
GET /api/wallet
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "balance": 250.00,
  "transactions": [
    {
      "type": "credit",
      "amount": 100,
      "description": "Refund for order #5",
      "balance": 250,
      "created_at": "..."
    }
  ]
}
```

---

## 98. Get Wallet Transactions
```
GET /api/wallet/transactions
```
**Headers:** `Authorization: Bearer <token>`

**Query Params:** `?page=1&limit=20`

---

# 🏆 LOYALTY POINTS MODULE — `/api/loyalty` 🔒

---

## 99. Get Loyalty Points
```
GET /api/loyalty
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "points": 500,
  "value": "125.00",
  "history": [...]
}
```
> 1 point = ₹0.25 | Earn: 1 point per ₹10 spent

---

## 100. Check Redeem Value
```
POST /api/loyalty/redeem
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "points": 200
}
```
**Response:**
```json
{
  "success": true,
  "points_used": 200,
  "discount": "50.00",
  "message": "200 points = ₹50 discount"
}
```

---

# 🎧 SUPPORT MODULE — `/api/support` 🔒

---

## 101. Create Support Ticket
```
POST /api/support
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "subject": "My order not delivered",
  "message": "I ordered 5 days ago but haven't received it yet.",
  "order_id": 1,
  "priority": "high"
}
```
> `order_id` — optional
> `priority`: `low` | `medium` | `high`

---

## 102. Get My Tickets
```
GET /api/support/my
```
**Headers:** `Authorization: Bearer <token>`

---

## 103. Get Ticket Details
```
GET /api/support/:id
```
**Headers:** `Authorization: Bearer <token>`

---

## 104. Reply to Ticket
```
POST /api/support/:id/reply
```
**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "message": "We are looking into this issue.",
  "is_admin": false
}
```

---

## 105. Close Ticket
```
PATCH /api/support/:id/close
```
**Headers:** `Authorization: Bearer <token>`

---

## 106. Get All Tickets (Admin)
```
GET /api/support/all
```
**Headers:** `Authorization: Bearer <token>`

**Query Params:** `?page=1&limit=10&status=open&priority=high`

> `status`: `open` | `in_progress` | `resolved` | `closed`

---

# 🛠️ ADMIN MODULE — `/api/admin` 🔒

---

## 107. Dashboard Stats
```
GET /api/admin/dashboard
```
**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "success": true,
  "data": {
    "users": { "total": 150, "verified": 130, "today": 5 },
    "orders": { "total": 320, "pending": 12, "delivered": 280, "cancelled": 8, "today": 3 },
    "revenue": { "total_revenue": 485000, "today_revenue": 12000, "monthly_revenue": 95000 },
    "products": { "total": 85, "active": 80, "low_stock": 6, "out_of_stock": 2 },
    "recentOrders": [...],
    "topProducts": [...]
  }
}
```

---

## 108. Sales Report
```
GET /api/admin/reports/sales
```
**Headers:** `Authorization: Bearer <token>`

**Query Params:**
```
?from=2026-01-01&to=2026-07-08&group_by=day
```
> `group_by`: `day` | `week` | `month`

---

## 109. Get All Users
```
GET /api/admin/users
```
**Headers:** `Authorization: Bearer <token>`

**Query Params:** `?page=1&limit=20&search=aakash&status=active`

---

## 110. Toggle User Active/Inactive
```
PATCH /api/admin/users/:userId/toggle
```
**Headers:** `Authorization: Bearer <token>`

---

## 111. Low Stock Products
```
GET /api/admin/products/low-stock
```
**Headers:** `Authorization: Bearer <token>`

---

# 🔄 COMPLETE USER FLOW

```
1.  Register              → POST /api/auth/register
2.  Verify OTP            → POST /api/auth/verify-otp
3.  Login                 → POST /api/auth/login  ← Save token
4.  Add Address           → POST /api/addresses
5.  Browse Products       → GET  /api/products
6.  Search                → GET  /api/search?q=iphone
7.  Add to Cart           → POST /api/cart
8.  Apply Coupon          → POST /api/coupons/apply
9.  Place Order           → POST /api/orders
10. Create Razorpay Order → POST /api/payments/create-order  (if online)
11. Verify Payment        → POST /api/payments/verify
12. Track Order           → GET  /api/shipping/order/:orderId
13. Write Review          → POST /api/reviews  (after delivery)
14. Return Request        → POST /api/returns  (within 7 days)
15. Check Wallet          → GET  /api/wallet
16. Check Points          → GET  /api/loyalty
```

---

# ⚙️ ENVIRONMENT VARIABLES

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ecommerce

JWT_SECRET=your_jwt_secret_key

EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password

RAZORPAY_KEY_ID=rzp_test_XXXXXXXXXX
RAZORPAY_KEY_SECRET=XXXXXXXXXXXXXXXXXX

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:5173
```

---

# 📊 PROJECT STATS

| Category | Count |
|----------|-------|
| Total APIs | 111 |
| Database Tables | 27 |
| Modules | 23 |
| Controllers | 23 |
| Route Files | 23 |
| Middleware Files | 11 |

---

# 🔒 LEGEND

| Symbol | Meaning |
|--------|---------|
| 🔒 | Protected — Token required |
| No symbol | Public — No token needed |

---

*Built with Node.js, Express, MySQL, Razorpay, Cloudinary, Nodemailer*
