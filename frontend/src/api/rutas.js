import client from './client';

export const listRutas = async (filters = {}) => {
  const params = {};
  if (filters.zonaId) params.zona_id = filters.zonaId;
  if (filters.activo !== undefined) params.activo = filters.activo;
  const { data } = await client.get('/api/rutas', { params });
  return data.data;
};

export const getRuta = async (id) => {
  const { data } = await client.get(`/api/rutas/${id}`);
  return data.data;
};

export const createRuta = async (payload) => {
  const { data } = await client.post('/api/rutas', payload);
  return data;
};

export const updateRuta = async (id, payload) => {
  const { data } = await client.put(`/api/rutas/${id}`, payload);
  return data;
};

export const removeRuta = async (id) => {
  const { data } = await client.delete(`/api/rutas/${id}`);
  return data;
};
