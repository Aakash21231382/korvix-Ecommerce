import axiosInstance from './axiosInstance';

export const reviewApi = {
  // Add Review (🔒 Protected)
  addReview: (reviewData) => {
    return axiosInstance.post('/reviews', reviewData);
  },

  // Get Product Reviews (🌐 Public)
  getProductReviews: (productId, params) => {
    return axiosInstance.get(`/reviews/product/${productId}`, { params });
  },

  // Get My Reviews (🔒 Protected)
  getMyReviews: () => {
    return axiosInstance.get('/reviews/my');
  },

  // Mark Review Helpful (🌐 Public)
  markReviewHelpful: (reviewId) => {
    return axiosInstance.patch(`/reviews/${reviewId}/helpful`);
  },

  // Delete My Review (🔒 Protected)
  deleteReview: (reviewId) => {
    return axiosInstance.delete(`/reviews/${reviewId}`);
  }
};