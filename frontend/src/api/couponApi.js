import axiosInstance from './axiosInstance';

export const couponApi = {
  // Apply Coupon — check discount (🔒 Protected)
  applyCoupon: (couponData) => {
    // couponData = { code, order_amount }
    return axiosInstance.post('/coupons/apply', couponData);
  },

  // Create Coupon (👑 Admin)
  createCoupon: (couponData) => {
    return axiosInstance.post('/coupons', couponData);
  },

  // Get All Coupons (👑 Admin)
  getAllCoupons: () => {
    return axiosInstance.get('/coupons');
  },

  // Update Coupon (👑 Admin)
  updateCoupon: (id, couponData) => {
    return axiosInstance.put(`/coupons/${id}`, couponData);
  },

  // Delete Coupon (👑 Admin)
  deleteCoupon: (id) => {
    return axiosInstance.delete(`/coupons/${id}`);
  },
};
