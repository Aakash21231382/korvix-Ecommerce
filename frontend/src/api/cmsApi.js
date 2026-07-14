import axiosInstance from './axiosInstance';

export const cmsApi = {
  // Get All CMS Pages (🌐 Public)
  getAllPages: () => {
    return axiosInstance.get('/cms');
  },

  // Get Page By Slug (🌐 Public)
  getPageBySlug: (slug) => {
    return axiosInstance.get(`/cms/${slug}`);
  },

  // Create CMS Page (👑 Admin)
  createPage: (pageData) => {
    return axiosInstance.post('/cms', pageData);
  },

  // Update CMS Page (👑 Admin)
  updatePage: (id, pageData) => {
    return axiosInstance.put(`/cms/${id}`, pageData);
  },

  // Delete CMS Page (👑 Admin)
  deletePage: (id) => {
    return axiosInstance.delete(`/cms/${id}`);
  }
};