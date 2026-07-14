import axiosInstance from './axiosInstance';

export const cartApi = {
  // Add to Cart (🔒 Protected)
  addToCart: (cartData) => {
    return axiosInstance.post('/cart', cartData);
  },

  // Get Cart (🔒 Protected)
  getCart: () => {
    return axiosInstance.get('/cart');
  },

  // Update Cart Item Quantity (🔒 Protected)
  updateCartItem: (cartId, quantityData) => {
    return axiosInstance.put(`/cart/${cartId}`, quantityData);
  },

  // Remove Cart Item (🔒 Protected)
  removeCartItem: (cartId) => {
    return axiosInstance.delete(`/cart/${cartId}`);
  },

  // Clear Cart (🔒 Protected)
  clearCart: () => {
    return axiosInstance.delete('/cart/clear');
  }
};