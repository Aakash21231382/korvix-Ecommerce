import { createSlice } from '@reduxjs/toolkit';

const productSlice = createSlice({
  name: 'product',
  initialState: {
    products: [],
    currentProduct: null,
    total: 0,
    currentPage: 1,
    totalPages: 1,
    loading: false,
    error: null,
    filters: {
      search: '',
      category_id: null,
      brand: null,
      minPrice: null,
      maxPrice: null,
      sort: 'latest',
      page: 1,
      limit: 12,
    },
  },
  reducers: {
    setProducts: (state, action) => {
      const { products, total, currentPage, totalPages } = action.payload;
      state.products   = products;
      state.total      = total;
      state.currentPage = currentPage;
      state.totalPages  = totalPages;
    },
    setCurrentProduct: (state, action) => {
      state.currentProduct = action.payload;
    },
    setProductLoading: (state, action) => {
      state.loading = action.payload;
    },
    setProductError: (state, action) => {
      state.error = action.payload;
    },
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters: (state) => {
      state.filters = {
        search: '', category_id: null, brand: null,
        minPrice: null, maxPrice: null, sort: 'latest', page: 1, limit: 12,
      };
    },
  },
});

export const {
  setProducts, setCurrentProduct, setProductLoading,
  setProductError, setFilters, resetFilters,
} = productSlice.actions;

export default productSlice.reducer;
