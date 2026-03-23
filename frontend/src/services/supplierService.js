// frontend/src/services/supplierService.js
import api from './api';

export const getSuppliers = async (params = {}) => {
  const response = await api.get('/suppliers', { params });
  return response;
};

export const getSupplier = async (id) => {
  const response = await api.get(`/suppliers/${id}`);
  return response.data;
};

export const createSupplier = async (data) => {
  const response = await api.post('/suppliers', data);
  return response;
};

export const updateSupplier = async (id, data) => {
  const response = await api.put(`/suppliers/${id}`, data);
  return response;
};

export const deleteSupplier = async (id) => {
  const response = await api.delete(`/suppliers/${id}`);
  return response;
};

export const linkProductToSupplier = async (supplierId, productId, price) => {
  const response = await api.post(`/suppliers/${supplierId}/products`, { productId, price });
  return response;
};

export const getSupplierStats = async () => {
  const response = await api.get('/suppliers/stats/summary');
  return response;
};