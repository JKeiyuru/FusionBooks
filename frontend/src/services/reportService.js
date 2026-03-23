// frontend/src/services/reportService.js
import api from './api';

export const getDashboardStats = async (params = {}) => {
  const response = await api.get('/reports/dashboard', { params });
  return response;
};

export const generateSalesReport = async (data) => {
  const response = await api.post('/reports/sales', data);
  return response;
};

export const generateInventoryReport = async (data) => {
  const response = await api.post('/reports/inventory', data);
  return response;
};

export const generateProfitLossReport = async (data) => {
  const response = await api.post('/reports/profit-loss', data);
  return response;
};