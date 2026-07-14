import { createSlice } from '@reduxjs/toolkit';

// Page load hone par check karenge ki kya pehle se token aur user saved hai
const token = localStorage.getItem('token');
const user = JSON.parse(localStorage.getItem('user')) || null;

const initialState = {
  user: user,
  token: token,
  isAuthenticated: !!token, // Agar token hai to true, warna false
  role: user ? user.role : null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Jab user successfully login karega
    loginSuccess: (state, action) => {
      state.user = action.payload.user;
      state.token = action.payload.token;
      state.isAuthenticated = true;
      state.role = action.payload.user.role;

      // LocalStorage mein save kar do
      localStorage.setItem('token', action.payload.token);
      localStorage.setItem('user', JSON.stringify(action.payload.user));
    },
    
    // Jab user logout karega
    logoutUser: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.role = null;

      // LocalStorage se remove kar do
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },

    // Agar user apni profile update karta hai (name, phone)
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem('user', JSON.stringify(state.user));
    }
  }
});

export const { loginSuccess, logoutUser, updateUser } = authSlice.actions;
export default authSlice.reducer;