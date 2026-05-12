import client from './client';

export const listZonas = async () => {
  const { data } = await client.get('/api/zonas');
  return data.data;
};

export const getZona = async (id) => {
  const { data } = await client.get(`/api/zonas/${id}`);
  return data.data;
};

export const createZona = async (payload) => {
  const { data } = await client.post('/api/zonas', payload);
  return data;
};

export const updateZona = async (id, payload) => {
  const { data } = await client.put(`/api/zonas/${id}`, payload);
  return data;
};

export const removeZona = async (id) => {
  const { data } = await client.delete(`/api/zonas/${id}`);
  return data;
};
