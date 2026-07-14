import axiosInstance from './axiosInstance';

export const wishlistApi = {
  // Add Product to Wishlist (🔒 Protected)
  addToWishlist: (wishlistData) => {
    return axiosInstance.post('/wishlist/add', wishlistData);
  },

  // Get My Wishlist (🔒 Protected)
  getWishlist: () => {
    return axiosInstance.get('/wishlist');
  },

  // Remove Product from Wishlist (🔒 Protected)
  removeFromWishlist: (productId) => {
    return axiosInstance.delete(`/wishlist/remove/${productId}`);
  },

  // Clear Wishlist (🔒 Protected)
  clearWishlist: () => {
    return axiosInstance.delete('/wishlist/clear');
  }
};