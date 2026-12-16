import axios from 'axios';

export const API_ORIGIN = import.meta.env.VITE_API_URL || '';

// One shared Axios instance. withCredentials sends the httpOnly login cookie automatically.
const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const url = error.config?.url || '';
    if (error.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/me')) {
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED') return 'Cannot reach the server. Check that the backend is running.';
  return fallback;
};

export const getFieldErrors = (error) => error.response?.data?.errors || {};

export const photoUrl = (path) => (path ? `${API_ORIGIN}${path}` : null);

export default api;
