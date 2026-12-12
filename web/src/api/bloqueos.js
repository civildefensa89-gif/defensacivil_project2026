import { api } from './axios.js';

// Bloqueos (RF18) solo ADMIN. `valor` en POST solo; se guarda `valor_hash`; no se devuelve en claro.
export async function listarBloqueos() {
  const { data } = await api.get('/api/bloqueos');
  return data.datos;
}
export async function crearBloqueo(payload) {
  const { data } = await api.post('/api/bloqueos', payload);
  return data.datos;
}
export async function eliminarBloqueo(id) {
  const { data } = await api.delete(`/api/bloqueos/${id}`);
  return data.datos;
}
