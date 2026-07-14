import axiosInstance from './axiosInstance';

export const returnApi = {
  // Request Return with optional images (🔒 Protected)
  // returnData should be a FormData object
  requestReturn: (formData) => {
    return axiosInstance.post('/returns', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Get My Returns (🔒 Protected)
  getMyReturns: () => {
    return axiosInstance.get('/returns/my');
  },

  // Get Seller Returns (🏪 Seller)
  getSellerReturns: (params) => {
    return axiosInstance.get('/returns/seller', { params });
  },

  // Get All Returns (👑 Admin)
  getAllReturns: (params) => {
    return axiosInstance.get('/returns/all', { params });
  },

  // Update Return Status (👑 Admin)
  updateReturnStatus: (returnId, statusData) => {
    return axiosInstance.patch(`/returns/${returnId}/status`, statusData);
  }
};
