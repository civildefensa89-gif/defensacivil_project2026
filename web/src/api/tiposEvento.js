import { api } from './axios.js';

export async function listarTiposEvento() {
  const { data } = await api.get('/api/tipos-evento');
  return data.datos;
}
