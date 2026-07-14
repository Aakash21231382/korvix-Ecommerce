import { createSlice } from '@reduxjs/toolkit';

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    orders: [],
    currentOrder: null,
    total: 0,
    currentPage: 1,
    totalPages: 1,
    loading: false,
  },
  reducers: {
    setOrders: (state, action) => {
      const { data, total, currentPage, totalPages } = action.payload;
      state.orders      = data;
      state.total       = total;
      state.currentPage = currentPage;
      state.totalPages  = totalPages;
    },
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
    setOrderLoading: (state, action) => {
      state.loading = action.payload;
    },
    updateOrderStatusLocal: (state, action) => {
      const { orderId, order_status, payment_status } = action.payload;
      const order = state.orders.find((o) => o.order_id === orderId);
      if (order) {
        if (order_status)   order.order_status   = order_status;
        if (payment_status) order.payment_status = payment_status;
      }
      if (state.currentOrder?.id === orderId) {
        if (order_status)   state.currentOrder.order_status   = order_status;
        if (payment_status) state.currentOrder.payment_status = payment_status;
      }
    },
  },
});

export const { setOrders, setCurrentOrder, setOrderLoading, updateOrderStatusLocal } = orderSlice.actions;
export default orderSlice.reducer;
