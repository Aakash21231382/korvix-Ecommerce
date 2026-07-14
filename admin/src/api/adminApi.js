import axiosInstance from './axiosInstance';

export const adminApi = {
  // ── AUTH (uses same /auth routes as backend) ──────────────────────
  login: (credentials) => axiosInstance.post('/auth/login', credentials),
  logout: ()           => axiosInstance.post('/auth/logout'),
  getProfile: ()       => axiosInstance.get('/auth/profile'),

  // ── DASHBOARD ─────────────────────────────────────────────────────
  getDashboardStats: () => axiosInstance.get('/admin/dashboard'),
  getSalesReport: (params) => axiosInstance.get('/admin/reports/sales', { params }),

  // ── USERS ─────────────────────────────────────────────────────────
  getAllUsers: (params)         => axiosInstance.get('/admin/users', { params }),
  toggleUserStatus: (userId)   => axiosInstance.patch(`/admin/users/${userId}/toggle`),
  getSellers: ()               => axiosInstance.get('/admin/sellers'),

  // ── SELLER ────────────────────────────────────────────────────────
  getSellerReviews: (params)  => axiosInstance.get('/reviews/seller', { params }),
  getSellerReturns: (params)  => axiosInstance.get('/returns/seller', { params }),
  getSellerNotifications: (params) => axiosInstance.get('/notifications', { params }),
  markNotificationRead: (id)       => axiosInstance.patch(`/notifications/${id}/read`),
  markAllNotificationsRead: ()     => axiosInstance.patch('/notifications/read-all'),
  deleteNotification: (id)         => axiosInstance.delete(`/notifications/${id}`),
  getSellerOrders: (params)   => axiosInstance.get('/orders/seller-orders', { params }),
  getSellerOrderById: (id)    => axiosInstance.get(`/orders/${id}`),
  getSellerEarnings: ()       => axiosInstance.get('/admin/seller/earnings'),
  updateSellerOrderStatus: (id, data) => axiosInstance.patch(`/orders/${id}/seller-status`, data),

  // ── CATEGORIES ────────────────────────────────────────────────────
  getAllCategories: (params)              => axiosInstance.get('/categories', { params }),
  getCategoryById: (id)                  => axiosInstance.get(`/categories/${id}`),
  createCategory: (data)                 => axiosInstance.post('/categories', data),
  updateCategory: (id, data)             => axiosInstance.put(`/categories/${id}`, data),
  deleteCategory: (id)                   => axiosInstance.delete(`/categories/${id}`),

  // ── BRANDS ────────────────────────────────────────────────────────
  getAllBrands: (params)   => axiosInstance.get('/brands', { params }),
  createBrand: (data)      => axiosInstance.post('/brands', data),
  updateBrand: (id, data)  => axiosInstance.put(`/brands/${id}`, data),
  deleteBrand: (id)        => axiosInstance.delete(`/brands/${id}`),

  // ── PRODUCTS ──────────────────────────────────────────────────────
  getAllProducts: (params)        => axiosInstance.get('/products', { params }),
  getProductById: (id)            => axiosInstance.get(`/products/${id}`),
  createProduct: (data)           => axiosInstance.post('/products', data),
  updateProduct: (id, data)       => axiosInstance.put(`/products/${id}`, data),
  deleteProduct: (id)             => axiosInstance.delete(`/products/${id}`),
  getProductImages: (productId)   => axiosInstance.get(`/products/${productId}/images`),
  deleteProductImage: (imageId)   => axiosInstance.delete(`/products/images/${imageId}`),

  // ── ORDERS ────────────────────────────────────────────────────────
  getAllOrders: (params)              => axiosInstance.get('/orders', { params }),
  getOrderById: (id)                  => axiosInstance.get(`/orders/${id}`),
  updateOrderStatus: (id, data)       => axiosInstance.patch(`/orders/${id}/status`, data),

  // ── RETURNS ───────────────────────────────────────────────────────
  getAllReturns: (params)        => axiosInstance.get('/returns/all', { params }),
  updateReturnStatus: (id, data) => axiosInstance.patch(`/returns/${id}/status`, data),

  // ── REVIEWS ───────────────────────────────────────────────────────
  getLowStockProducts: () => axiosInstance.get('/admin/products/low-stock'),

  // ── BANNERS ───────────────────────────────────────────────────────
  getAllBanners: ()        => axiosInstance.get('/banners/all'),
  createBanner: (data)    => axiosInstance.post('/banners', data),
  updateBanner: (id, data) => axiosInstance.put(`/banners/${id}`, data),
  deleteBanner: (id)      => axiosInstance.delete(`/banners/${id}`),

  // ── COUPONS ───────────────────────────────────────────────────────
  getAllCoupons: ()         => axiosInstance.get('/coupons'),
  createCoupon: (data)     => axiosInstance.post('/coupons', data),
  updateCoupon: (id, data) => axiosInstance.put(`/coupons/${id}`, data),
  deleteCoupon: (id)       => axiosInstance.delete(`/coupons/${id}`),

  // ── SUPPORT ───────────────────────────────────────────────────────
  getAllTickets: (params)   => axiosInstance.get('/support/all', { params }),
  getTicketById: (id)       => axiosInstance.get(`/support/${id}`),
  replyToTicket: (id, data) => axiosInstance.post(`/support/${id}/reply`, data),
  closeTicket: (id)         => axiosInstance.patch(`/support/${id}/close`),

  // ── UPLOAD ────────────────────────────────────────────────────────
  uploadSingleImage: (formData) => axiosInstance.post('/upload/single', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  uploadMultipleImages: (formData) => axiosInstance.post('/upload/multiple', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),

  // ── SHIPPING ──────────────────────────────────────────────────────
  updateShipment: (orderId, data) => axiosInstance.put(`/shipping/order/${orderId}`, data),
};
