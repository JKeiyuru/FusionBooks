// frontend/src/services/inventoryService.js
import api from './api';

export const getInventoryLogs = async (params = {}) => {
  const response = await api.get('/inventory/logs', { params });
  return response;
};

export const createInventoryLog = async (data) => {
  const response = await api.post('/inventory/logs', data);
  return response;
};

export const getInventorySummary = async (params = {}) => {
  const response = await api.get('/inventory/summary', { params });
  return response;
};

export const getProductInventoryHistory = async (productId, params = {}) => {
  const response = await api.get(`/inventory/product/${productId}`, { params });
  return response;
};

export const stockTake = async (items) => {
  const response = await api.post('/inventory/stock-take', { items });
  return response;
};