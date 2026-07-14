import axiosInstance from './axiosInstance';

export const loyaltyApi = {
  // Get Loyalty Points Balance & History (🔒 Protected)
  getLoyaltyPoints: () => {
    return axiosInstance.get('/loyalty');
  },

  // Redeem Points (🔒 Protected)
  redeemPoints: (redeemData) => {
    return axiosInstance.post('/loyalty/redeem', redeemData);
  }
};