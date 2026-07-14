import axiosInstance from './axiosInstance';

export const shippingApi = {
  // Check Pincode Serviceability (🌐 Public)
  checkPincode: (pincode) => {
    return axiosInstance.get(`/shipping/pincode/${pincode}`);
  },

  // Get Shipment Details / Tracking (🔒 Protected)
  getShipmentDetails: (orderId) => {
    return axiosInstance.get(`/shipping/order/${orderId}`);
  },

  // Update Shipment Tracking (👑 Admin)
  updateShipment: (orderId, trackingData) => {
    return axiosInstance.put(`/shipping/order/${orderId}`, trackingData);
  }
};