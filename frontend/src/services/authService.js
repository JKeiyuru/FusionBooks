// frontend/src/services/authService.js
import api from './api';

export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response;
};

export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response;
};

export const logout = async () => {
  const response = await api.post('/auth/logout');
  return response;
};

export const getCurrentUser = async () => {
  const response = await api.get('/users/me');
  return response.data;
};