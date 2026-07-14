import axiosInstance from './axiosInstance';

export const authApi = {
  // 1. Register a new user
  register: (userData) => {
    return axiosInstance.post('/auth/register', userData);
  },

  // 2. Verify OTP after registration
  verifyOtp: (otpData) => {
    // otpData = { email, otp }
    return axiosInstance.post('/auth/verify-otp', otpData);
  },

  // 3. Login User / Seller
  login: (credentials) => {
    // credentials = { email, password }
    return axiosInstance.post('/auth/login', credentials);
  },

  // 4. Get Logged in User Profile (🔒 Protected)
  getProfile: () => {
    return axiosInstance.get('/auth/profile');
  },

  // 5. Update Profile (🔒 Protected)
  updateProfile: (profileData) => {
    return axiosInstance.put('/auth/profile', profileData);
  },

  // 6. Forgot Password - Send OTP
  forgotPassword: (emailData) => {
    return axiosInstance.post('/auth/forgot-password', emailData);
  },

  // 7. Reset Password with OTP
  resetPassword: (resetData) => {
    // resetData = { email, otp, newPassword }
    return axiosInstance.put('/auth/reset-password', resetData);
  },

  // 8. Resend OTP
  resendOtp: (emailData) => {
    // emailData = { email }
    return axiosInstance.post('/auth/resend-otp', emailData);
  },

  // 9. Verify Forgot Password OTP
  verifyForgotOtp: (otpData) => {
    // otpData = { email, otp }
    return axiosInstance.post('/auth/verify-forgot-otp', otpData);
  },

  // 10. Change Password (🔒 Protected)
  changePassword: (passwordData) => {
    // passwordData = { oldPassword, newPassword }
    return axiosInstance.put('/auth/change-password', passwordData);
  },

  // 11. Delete Account (🔒 Protected)
  deleteAccount: (passwordData) => {
    return axiosInstance.delete('/auth/delete-account', { data: passwordData });
  },

  // 12. Logout (🔒 Protected)
  logout: () => {
    return axiosInstance.post('/auth/logout');
  }
};