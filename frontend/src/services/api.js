import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    localStorage.setItem('token', token);
  } else {
    delete api.defaults.headers.common['Authorization'];
    localStorage.removeItem('token');
  }
};

// Load token from storage on init
const existing = localStorage.getItem('token');
if (existing) setAuthToken(existing);

export default api;
