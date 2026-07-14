import { createSlice } from '@reduxjs/toolkit';

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],   // [{ id, product_id, name, brand, selling_price, mrp, thumbnail }]
  },
  reducers: {
    setWishlist: (state, action) => {
      state.items = action.payload;
    },
    addWishlistItem: (state, action) => {
      const exists = state.items.some((i) => i.product_id === action.payload.product_id);
      if (!exists) state.items.push(action.payload);
    },
    removeWishlistItem: (state, action) => {
      state.items = state.items.filter((i) => i.product_id !== action.payload);
    },
    clearWishlistItems: (state) => {
      state.items = [];
    },
  },
});

export const { setWishlist, addWishlistItem, removeWishlistItem, clearWishlistItems } = wishlistSlice.actions;
export default wishlistSlice.reducer;
