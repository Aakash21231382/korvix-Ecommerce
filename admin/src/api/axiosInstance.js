import axios from 'axios';

// .env file se backend ka URL fetch karega (e.g., http://localhost:5000/api)
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 🚀 REQUEST INTERCEPTOR: Har API call se pehle Admin ka Token attach karega
axiosInstance.interceptors.request.use(
  (config) => {
    // Admin token local storage se nikalna
    const token = localStorage.getItem('adminToken'); // Admin ke liye 'adminToken' use karna better hai
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 🛡️ RESPONSE INTERCEPTOR: Agar token expire ho gaya (401), toh wapas login par bhejega
axiosInstance.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/login'; 
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;