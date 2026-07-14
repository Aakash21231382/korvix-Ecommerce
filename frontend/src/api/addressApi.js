import axiosInstance from './axiosInstance';

export const addressApi = {
  // Add New Address (🔒 Protected)
  addAddress: (addressData) => {
    return axiosInstance.post('/addresses', addressData);
  },

  // Get All Addresses of Logged-in User (🔒 Protected)
  getAllAddresses: () => {
    return axiosInstance.get('/addresses');
  },

  // Get Address By ID (🔒 Protected)
  getAddressById: (id) => {
    return axiosInstance.get(`/addresses/${id}`);
  },

  // Update Address (🔒 Protected)
  updateAddress: (id, addressData) => {
    return axiosInstance.put(`/addresses/${id}`, addressData);
  },

  // Set Address as Default (🔒 Protected)
  setDefaultAddress: (id) => {
    return axiosInstance.patch(`/addresses/${id}/default`);
  },

  // Delete Address (🔒 Protected)
  deleteAddress: (id) => {
    return axiosInstance.delete(`/addresses/${id}`);
  }
};