import client from './client';

export const ultimasPosiciones = async () => {
  const { data } = await client.get('/api/gps/ultimas');
  return data.data;
};

export const historialCompactador = async (id, limit = 100) => {
  const { data } = await client.get(`/api/gps/compactador/${id}`, { params: { limit } });
  return data.data;
};
