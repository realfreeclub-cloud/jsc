import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api/v1' : 'http://localhost:5000/api/v1'),
});

api.interceptors.request.use((config) => {
  const rawToken = localStorage.getItem('jsc_token') || localStorage.getItem('token');
  const token = rawToken && rawToken !== 'undefined' && rawToken !== 'null' ? rawToken.trim() : null;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear expired / invalid token and user data
      localStorage.removeItem('jsc_token');
      localStorage.removeItem('jsc_user');
      localStorage.removeItem('token');

      // If user is inside the student portal, redirect to login with return url
      if (window.location.pathname.startsWith('/student') && !window.location.pathname.includes('/login')) {
        const returnUrl = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `/login?redirect=${returnUrl}&expired=true`;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
