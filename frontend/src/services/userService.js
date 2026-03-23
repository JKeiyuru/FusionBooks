// frontend/src/services/userService.js
import api from './api';

export const getUsers = async (params = {}) => {
  const response = await api.get('/users', { params });
  return response;
};

export const getUser = async (id) => {
  const response = await api.get(`/users/${id}`);
  return response.data;
};

export const createUser = async (data) => {
  const response = await api.post('/auth/register', data);
  return response;
};

export const updateUser = async (id, data) => {
  const response = await api.put(`/users/${id}`, data);
  return response;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/users/${id}`);
  return response;
};