// Centralised route paths — use these instead of hardcoded strings

export const ROUTES = {
  // Public
  HOME:             '/',
  PRODUCTS:         '/products',
  PRODUCT_DETAIL:   (id) => `/products/${id}`,
  SEARCH:           '/search',
  CART:             '/cart',
  WISHLIST:         '/wishlist',
  CMS:              (slug) => `/cms/${slug}`,

  // Payment results
  PAYMENT_SUCCESS:  '/payment/success',
  PAYMENT_FAILED:   '/payment/failed',

  // Auth
  LOGIN:            '/login',
  REGISTER:         '/register',
  SELLER_REGISTER:  '/seller/register',
  VERIFY_OTP:       '/verify-otp',
  FORGOT_PASSWORD:  '/forgot-password',
  VERIFY_FORGOT_OTP:'/verify-forgot-otp',
  RESET_PASSWORD:   '/reset-password',

  // User — Protected
  CHECKOUT:         '/checkout',
  ORDERS:           '/orders',
  ORDER_DETAIL:     (id) => `/orders/${id}`,
  TRACK_ORDER:      '/track',
  RETURN_REQUEST:   '/returns/new',

  PROFILE:          '/profile',
  EDIT_PROFILE:     '/profile/edit',
  CHANGE_PASSWORD:  '/change-password',

  ADDRESSES:        '/addresses',
  ADD_ADDRESS:      '/addresses/add',
  EDIT_ADDRESS:     (id) => `/addresses/edit/${id}`,

  WALLET:           '/wallet',
  LOYALTY:          '/loyalty',
  NOTIFICATIONS:    '/notifications',

  SUPPORT:          '/support',
  TICKET_DETAIL:    (id) => `/support/${id}`,

  MY_REVIEWS:       '/my-reviews',
  WRITE_REVIEW:     (productId) => `/review/write/${productId}`,

  // Seller
  SELLER_DASHBOARD: '/seller/dashboard',
  SELLER_PRODUCTS:  '/seller/products',
  SELLER_ADD_PRODUCT: '/seller/products/add',
  SELLER_EDIT_PRODUCT:(id) => `/seller/products/edit/${id}`,
  SELLER_PRODUCT_IMAGES:(id) => `/seller/products/${id}/images`,
  SELLER_ORDERS:    '/seller/orders',
  SELLER_ORDER_DETAIL:(id) => `/seller/orders/${id}`,
  SELLER_RETURNS:   '/seller/returns',
  SELLER_REVIEWS:   '/seller/reviews',
  SELLER_COUPONS:   '/seller/coupons',
  SELLER_ADD_COUPON:'/seller/coupons/add',
  SELLER_BANNERS:   '/seller/banners',
  SELLER_REPORTS:   '/seller/reports',
  SELLER_SHIPPING:  '/seller/shipping',
  SELLER_PROFILE:   '/seller/profile',
  SELLER_SUPPORT:   '/seller/support',
};
