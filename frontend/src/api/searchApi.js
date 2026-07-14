import axiosInstance from './axiosInstance';

export const searchApi = {
  // Search Products (🌐 Public)
  searchProducts: (params) => {
    return axiosInstance.get('/search', { params });
  },

  // Search Suggestions / Autocomplete (🌐 Public)
  getSuggestions: (params) => {
    return axiosInstance.get('/search/suggestions', { params });
  },

  // Trending Searches (🌐 Public)
  getTrendingSearches: () => {
    return axiosInstance.get('/search/trending');
  },

  // Get Search History (🔒 Protected)
  getSearchHistory: () => {
    return axiosInstance.get('/search/history');
  },

  // Clear Search History (🔒 Protected)
  clearSearchHistory: () => {
    return axiosInstance.delete('/search/history');
  }
};