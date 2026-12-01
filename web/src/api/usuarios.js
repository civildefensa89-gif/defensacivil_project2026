import { api } from './axios.js';

// Usuarios (RF02, solo ADMIN). Nunca `clave_hash`.
export async function listarUsuarios() {
  const { data } = await api.get('/api/usuarios');
  return data.datos;
}
export async function crearUsuario(payload) {
  const { data } = await api.post('/api/usuarios', payload);
  return data.datos;
}
export async function actualizarUsuario(id, payload) {
  const { data } = await api.patch(`/api/usuarios/${id}`, payload);
  return data.datos;
}
