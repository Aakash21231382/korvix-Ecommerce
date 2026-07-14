import axiosInstance from './axiosInstance';

export const brandApi = {
  // Get All Brands (🌐 Public)
  getAllBrands: (params) => {
    return axiosInstance.get('/brands', { params });
  },

  // Get Brand By ID (🌐 Public)
  getBrandById: (id) => {
    return axiosInstance.get(`/brands/${id}`);
  },

  // Create Brand (👑 Admin)
  createBrand: (brandData) => {
    return axiosInstance.post('/brands', brandData);
  },

  // Update Brand (👑 Admin)
  updateBrand: (id, brandData) => {
    return axiosInstance.put(`/brands/${id}`, brandData);
  },

  // Delete Brand (👑 Admin)
  deleteBrand: (id) => {
    return axiosInstance.delete(`/brands/${id}`);
  }
};