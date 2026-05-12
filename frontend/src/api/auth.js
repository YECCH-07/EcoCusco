import client from './client';

export const login = async (usuario, password) => {
  const { data } = await client.post('/api/login', { usuario, password });
  return data;
};

export const me = async () => {
  const { data } = await client.get('/api/me');
  return data.user;
};
