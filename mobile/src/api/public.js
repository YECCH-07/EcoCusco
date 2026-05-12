import client from './client';

export const listZonas = async () => {
  const { data } = await client.get('/api/public/zonas');
  return data.data;
};

export const listRutas = async (zonaId) => {
  const params = {};
  if (zonaId) params.zona_id = zonaId;
  const { data } = await client.get('/api/public/rutas', { params });
  return data.data;
};

export const getCiudadano = async (deviceId) => {
  try {
    const { data } = await client.get(`/api/public/ciudadanos/${deviceId}`);
    return data.data;
  } catch (err) {
    if (err.response?.status === 404) return null;
    throw err;
  }
};

export const upsertCiudadano = async (payload) => {
  const { data } = await client.post('/api/public/ciudadanos', payload);
  return data.data;
};

export const updateCiudadano = async (deviceId, payload) => {
  const { data } = await client.put(`/api/public/ciudadanos/${deviceId}`, payload);
  return data;
};
