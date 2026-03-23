// frontend/src/services/salesService.js
import api from './api';

export const createSale = async (saleData) => {
  const response = await api.post('/sales', saleData);
  return response;
};

export const getSales = async (params = {}) => {
  const response = await api.get('/sales', { params });
  return response;
};

export const getSale = async (id) => {
  const response = await api.get(`/sales/${id}`);
  return response.data;
};

export const getDailySales = async (date) => {
  const response = await api.get(`/sales/daily/${date}`);
  return response;
};