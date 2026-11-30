import { api } from './axios.js';

// POST /api/auth/login -> { ok, datos: { token, usuario } }. Nunca `clave_hash`.
export async function loginApi(usuario, clave) {
  const { data } = await api.post('/api/auth/login', { usuario, clave });
  return data.datos; // { token, usuario }
}

// GET /api/auth/me -> sesión actual.
export async function meApi() {
  const { data } = await api.get('/api/auth/me');
  return data.datos;
}
