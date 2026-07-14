import axios from 'axios';

// .env se base URL fetch kar rahe hain
const BASE_URL = import.meta.env.VITE_API_BASE_URL;

const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 🚀 REQUEST INTERCEPTOR: Har API call se pehle ye chalega
axiosInstance.interceptors.request.use(
  (config) => {
    // LocalStorage (ya jahan bhi aap token save karenge) se token nikalna
    const token = localStorage.getItem('token');
    
    // Agar token hai, toh usko header mein attach kar do (🔒 Protected Routes ke liye)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 🛡️ RESPONSE INTERCEPTOR: Backend se response aane par ye chalega
axiosInstance.interceptors.response.use(
  (response) => {
    // Agar response success hai toh direct data return karo
    return response.data;
  },
  (error) => {
    // Agar Token expire ho gaya hai (401 Unauthorized)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token'); // Token delete karo
      window.location.href = '/login'; // User ko login par bhej do
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;