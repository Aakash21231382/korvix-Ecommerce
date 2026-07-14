import axiosInstance from './axiosInstance';

export const orderApi = {
  // Place Order (🔒 Protected)
  placeOrder: (orderData) => {
    return axiosInstance.post('/orders', orderData);
  },

  // Get My Orders (🔒 Protected)
  getMyOrders: (params) => {
    return axiosInstance.get('/orders/my-orders', { params });
  },

  // Get Order By ID (🔒 Protected)
  getOrderById: (orderId) => {
    return axiosInstance.get(`/orders/${orderId}`);
  },

  // Cancel Order (🔒 Protected)
  cancelOrder: (orderId) => {
    return axiosInstance.patch(`/orders/${orderId}/cancel`);
  },

  // Get All Orders - Admin (👑 Admin)
  getAllOrders: (params) => {
    return axiosInstance.get('/orders', { params });
  },

  // Get Seller Orders (🏪 Seller)
  getSellerOrders: (params) => {
    return axiosInstance.get('/orders/seller-orders', { params });
  },

  // Update Order Status — Seller (🏪 Seller)
  updateSellerOrderStatus: (orderId, statusData) => {
    return axiosInstance.patch(`/orders/${orderId}/seller-status`, statusData);
  },

  // Update Order Status - Admin (👑 Admin)
  updateOrderStatus: (orderId, statusData) => {
    return axiosInstance.patch(`/orders/${orderId}/status`, statusData);
  },

  // Get Seller Earnings Summary (🏪 Seller)
  getSellerEarnings: () => {
    return axiosInstance.get('/admin/seller/earnings');
  },
};
