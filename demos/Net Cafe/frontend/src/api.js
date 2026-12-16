import axios from 'axios';

// Add a request interceptor to include the admin token
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://app.corevex.tech/net-cafe/api'
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers['x-admin-token'] = token;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
