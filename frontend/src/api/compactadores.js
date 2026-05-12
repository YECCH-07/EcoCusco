import client from './client';

export const listCompactadores = async (filters = {}) => {
  const params = {};
  if (filters.estado) params.estado = filters.estado;
  const { data } = await client.get('/api/compactadores', { params });
  return data.data;
};

export const getCompactador = async (id) => {
  const { data } = await client.get(`/api/compactadores/${id}`);
  return data.data;
};

export const createCompactador = async (payload) => {
  const { data } = await client.post('/api/compactadores', payload);
  return data;
};

export const updateCompactador = async (id, payload) => {
  const { data } = await client.put(`/api/compactadores/${id}`, payload);
  return data;
};

export const removeCompactador = async (id) => {
  const { data } = await client.delete(`/api/compactadores/${id}`);
  return data;
};
