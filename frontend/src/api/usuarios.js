import client from './client';

export const listUsuarios = async () => {
  const { data } = await client.get('/api/usuarios');
  return data.data;
};

export const getUsuario = async (id) => {
  const { data } = await client.get(`/api/usuarios/${id}`);
  return data.data;
};

export const createUsuario = async (payload) => {
  const { data } = await client.post('/api/usuarios', payload);
  return data;
};

export const updateUsuario = async (id, payload) => {
  const { data } = await client.put(`/api/usuarios/${id}`, payload);
  return data;
};

export const deactivateUsuario = async (id) => {
  const { data } = await client.delete(`/api/usuarios/${id}`);
  return data;
};
