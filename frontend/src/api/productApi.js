import axiosInstance from './axiosInstance';

export const productApi = {
  // Get All Products (🌐 Public)
  getAllProducts: (params) => {
    return axiosInstance.get('/products', { params });
  },

  // Get Product By ID (🌐 Public)
  getProductById: (id) => {
    return axiosInstance.get(`/products/${id}`);
  },

  // Create Product (👑 Admin)
  createProduct: (productData) => {
    return axiosInstance.post('/products', productData);
  },

  // Update Product (👑 Admin)
  updateProduct: (id, productData) => {
    return axiosInstance.put(`/products/${id}`, productData);
  },

  // Delete Product (👑 Admin)
  deleteProduct: (id) => {
    return axiosInstance.delete(`/products/${id}`);
  },

  // Get Product Images (🌐 Public)
  getProductImages: (productId) => {
    return axiosInstance.get(`/products/${productId}/images`);
  },

  // Add Product Images (👑 Admin) — multipart/form-data
  addProductImages: (productId, formData) => {
    return axiosInstance.post(`/products/${productId}/images`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Delete Product Image (👑 Admin)
  deleteProductImage: (imageId) => {
    return axiosInstance.delete(`/products/images/${imageId}`);
  },

  // Set Thumbnail (👑 Admin)
  setThumbnail: (productId, data) => {
    return axiosInstance.put(`/products/${productId}/thumbnail`, data);
  },

  // Update Image Order (👑 Admin)
  updateImageOrder: (productId, data) => {
    return axiosInstance.put(`/products/${productId}/images/order`, data);
  },
};
