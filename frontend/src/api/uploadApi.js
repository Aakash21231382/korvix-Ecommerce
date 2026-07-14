import axiosInstance from './axiosInstance';

export const uploadApi = {
  // Upload Single Image (👑 Admin)
  uploadSingleImage: (formData) => {
    return axiosInstance.post('/upload/single', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Upload Multiple Images (👑 Admin)
  uploadMultipleImages: (formData) => {
    return axiosInstance.post('/upload/multiple', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};