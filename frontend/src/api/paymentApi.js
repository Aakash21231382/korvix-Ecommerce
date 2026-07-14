import axiosInstance from './axiosInstance';

export const paymentApi = {
  // Create Razorpay Order (🔒 Protected)
  createRazorpayOrder: (orderData) => {
    return axiosInstance.post('/payments/create-order', orderData);
  },

  // Verify Razorpay Payment (🔒 Protected)
  verifyPayment: (paymentData) => {
    return axiosInstance.post('/payments/verify', paymentData);
  },

  // Refund Payment (👑 Admin)
  refundPayment: (refundData) => {
    return axiosInstance.post('/payments/refund', refundData);
  },

  // Get Payment Details (🔒 Protected)
  getPaymentDetails: (orderId) => {
    return axiosInstance.get(`/payments/${orderId}`);
  }
};