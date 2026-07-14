import axiosInstance from './axiosInstance';

export const categoryApi = {
  // Get All Categories (🌐 Public)
  getAllCategories: (params) => {
    return axiosInstance.get('/categories', { params });
  },

  // Get Category By ID (🌐 Public)
  getCategoryById: (id) => {
    return axiosInstance.get(`/categories/${id}`);
  },

  // Create Category (👑 Admin)
  createCategory: (categoryData) => {
    return axiosInstance.post('/categories', categoryData);
  },

  // Update Category (👑 Admin)
  updateCategory: (id, categoryData) => {
    return axiosInstance.put(`/categories/${id}`, categoryData);
  },

  // Delete Category (👑 Admin)
  deleteCategory: (id) => {
    return axiosInstance.delete(`/categories/${id}`);
  }
};