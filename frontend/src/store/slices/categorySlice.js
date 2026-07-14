import { createSlice } from '@reduxjs/toolkit';

const categorySlice = createSlice({
  name: 'category',
  initialState: {
    categories: [],
    loading: false,
  },
  reducers: {
    setCategories: (state, action) => {
      state.categories = action.payload;
    },
    setCategoryLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const { setCategories, setCategoryLoading } = categorySlice.actions;
export default categorySlice.reducer;
