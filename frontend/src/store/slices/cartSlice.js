import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],        // [{ cart_id, product_id, name, brand, selling_price, mrp, quantity, stock, thumbnail }]
    loading: false,
  },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload;
    },
    addItem: (state, action) => {
      const { product_id, quantity } = action.payload;
      const existing = state.items.find((i) => i.product_id === product_id);
      if (existing) {
        existing.quantity += quantity;
      } else {
        state.items.push(action.payload);
      }
    },
    removeItem: (state, action) => {
      state.items = state.items.filter((i) => i.cart_id !== action.payload);
    },
    updateQuantity: (state, action) => {
      const { cart_id, quantity } = action.payload;
      const item = state.items.find((i) => i.cart_id === cart_id);
      if (item) item.quantity = quantity;
    },
    clearCartItems: (state) => {
      state.items = [];
    },
    setCartLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setCart, addItem, removeItem,
  updateQuantity, clearCartItems, setCartLoading,
} = cartSlice.actions;

export default cartSlice.reducer;
