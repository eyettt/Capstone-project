// src/api/apiClient.ts
import axios from 'axios';

// Create a new axios instance
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

// ✅ Use an interceptor to automatically add the auth token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default apiClient;