import { createSlice } from '@reduxjs/toolkit';

const addressSlice = createSlice({
  name: 'address',
  initialState: {
    addresses: [],
    loading: false,
  },
  reducers: {
    setAddresses: (state, action) => {
      state.addresses = action.payload;
    },
    addAddress: (state, action) => {
      state.addresses.push(action.payload);
    },
    updateAddress: (state, action) => {
      const idx = state.addresses.findIndex((a) => a.id === action.payload.id);
      if (idx !== -1) state.addresses[idx] = action.payload;
    },
    deleteAddress: (state, action) => {
      state.addresses = state.addresses.filter((a) => a.id !== action.payload);
    },
    setDefaultAddress: (state, action) => {
      state.addresses = state.addresses.map((a) => ({
        ...a, is_default: a.id === action.payload,
      }));
    },
    setAddressLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
});

export const {
  setAddresses, addAddress, updateAddress,
  deleteAddress, setDefaultAddress, setAddressLoading,
} = addressSlice.actions;

export default addressSlice.reducer;
