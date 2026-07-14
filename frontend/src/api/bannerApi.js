import axiosInstance from './axiosInstance';

export const bannerApi = {
  // Get Active Banners (🌐 Public)
  getActiveBanners: (params) => {
    return axiosInstance.get('/banners', { params });
  },
  
  // Get All Banners (👑 Admin)
  getAllBanners: () => {
    return axiosInstance.get('/banners/all');
  },
  
  // Create Banner (👑 Admin)
  createBanner: (bannerData) => {
    return axiosInstance.post('/banners', bannerData);
  },

  // Update Banner (👑 Admin)
  updateBanner: (id, bannerData) => {
    return axiosInstance.put(`/banners/${id}`, bannerData);
  },

  // Delete Banner (👑 Admin)
  deleteBanner: (id) => {
    return axiosInstance.delete(`/banners/${id}`);
  }
};