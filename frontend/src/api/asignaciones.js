import client from './client';

export const listAsignaciones = async (filters = {}) => {
  const params = {};
  if (filters.fecha)        params.fecha = filters.fecha;
  if (filters.fechaDesde)   params.fecha_desde = filters.fechaDesde;
  if (filters.fechaHasta)   params.fecha_hasta = filters.fechaHasta;
  if (filters.estado)       params.estado = filters.estado;
  if (filters.rutaId)       params.ruta_id = filters.rutaId;
  const { data } = await client.get('/api/asignaciones', { params });
  return data.data;
};

export const getAsignacion = async (id) => {
  const { data } = await client.get(`/api/asignaciones/${id}`);
  return data.data;
};

export const createAsignacion = async (payload) => {
  const { data } = await client.post('/api/asignaciones', payload);
  return data;
};

export const updateAsignacion = async (id, payload) => {
  const { data } = await client.put(`/api/asignaciones/${id}`, payload);
  return data;
};

export const removeAsignacion = async (id) => {
  const { data } = await client.delete(`/api/asignaciones/${id}`);
  return data;
};
