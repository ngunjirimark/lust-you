import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

export const userAPI = {
  getDiscoverUsers: (page = 1) => api.get(`/users/discover?page=${page}`),
  getUserProfile: (userId) => api.get(`/users/${userId}`),
  likeUser: (userId, isLike) => api.post(`/users/${userId}/like`, { isLike }),
  uploadPhoto: (photoUrl, isProfile = false) => api.post('/users/upload-photo', { photoUrl, isProfile }),
  updateLocation: (latitude, longitude) => api.put('/users/location', { latitude, longitude }),
};

export const messageAPI = {
  sendMessage: (matchId, content, type = 'text') => api.post('/messages', { matchId, content, type }),
  getMessages: (matchId, page = 1) => api.get(`/messages/${matchId}?page=${page}`),
  getUserMatches: () => api.get('/messages/matches/user'),
};

export default api;