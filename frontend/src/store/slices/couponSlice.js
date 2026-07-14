import { createSlice } from '@reduxjs/toolkit';

const couponSlice = createSlice({
  name: 'coupon',
  initialState: {
    appliedCoupon: null,  // { coupon_id, code, discount_type, discount_value, discount, order_amount, final_amount }
    loading: false,
  },
  reducers: {
    applyCoupon: (state, action) => {
      state.appliedCoupon = action.payload;
    },
    removeCoupon: (state) => {
      state.appliedCoupon = null;
    },
    setCouponLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const { applyCoupon, removeCoupon, setCouponLoading } = couponSlice.actions;
export default couponSlice.reducer;
