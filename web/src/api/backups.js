import { api } from './axios.js';

export async function listarBackups() {
  const { data } = await api.get('/api/backups'); // solo ADMIN
  return data.datos;
}
