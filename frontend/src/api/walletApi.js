import axiosInstance from './axiosInstance';

export const walletApi = {
  // Get Wallet Balance & Recent Transactions (🔒 Protected)
  getWalletBalance: () => {
    return axiosInstance.get('/wallet');
  },

  // Get All Wallet Transactions (🔒 Protected)
  getAllTransactions: (params) => {
    return axiosInstance.get('/wallet/transactions', { params });
  }
};