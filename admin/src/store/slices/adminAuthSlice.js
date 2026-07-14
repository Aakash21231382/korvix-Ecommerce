import { createSlice } from '@reduxjs/toolkit';

const token = localStorage.getItem('adminToken');
const user  = JSON.parse(localStorage.getItem('adminUser') || 'null');

// Agar stored user seller hai toh clear kar do — admin panel access nahi milega
if (user?.role === 'seller') {
  localStorage.removeItem('adminToken');
  localStorage.removeItem('adminUser');
}

const adminAuthSlice = createSlice({
  name: 'adminAuth',
  initialState: {
    isAuthenticated: !!token && user?.role === 'admin',
    user: user?.role === 'admin' ? user : null,
    token: user?.role === 'admin' ? token : null,
  },
  reducers: {
    adminLoginSuccess: (state, action) => {
      // Double check — only admin allowed
      if (action.payload.user?.role !== 'admin') return;
      state.isAuthenticated = true;
      state.user  = action.payload.user;
      state.token = action.payload.token;
      localStorage.setItem('adminToken', action.payload.token);
      localStorage.setItem('adminUser',  JSON.stringify(action.payload.user));
    },
    adminLogout: (state) => {
      state.isAuthenticated = false;
      state.user  = null;
      state.token = null;
      localStorage.removeItem('adminToken');
      localStorage.removeItem('adminUser');
    },
  },
});

export const { adminLoginSuccess, adminLogout } = adminAuthSlice.actions;
export default adminAuthSlice.reducer;
