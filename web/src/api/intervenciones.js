import { api } from './axios.js';

// Actas. (docs/04-ARQUITECTURA endpoints.) Nunca `clave_hash`; personas asistidas solo roles autorizados + detalle.
export async function listarIntervenciones({ page = 1, limit = 20 } = {}) {
  const { data } = await api.get('/api/intervenciones', { params: { page, limit } });
  return data.datos; // { datos, paginacion }
}
export async function obtenerIntervencion(id) {
  const { data } = await api.get(`/api/intervenciones/${id}`);
  return data.datos;
}
export async function crearIntervencion(payload) {
  const { data } = await api.post('/api/intervenciones', payload);
  return data.datos;
}
export async function actualizarIntervencion(id, payload) {
  const { data } = await api.patch(`/api/intervenciones/${id}`, payload);
  return data.datos;
}
export async function cerrarIntervencion(id) {
  const { data } = await api.post(`/api/intervenciones/${id}/cerrar`);
  return data.datos;
}
export async function anularIntervencion(id, motivo_anulacion) {
  const { data } = await api.post(`/api/intervenciones/${id}/anular`, { motivo_anulacion });
  return data.datos;
}
export async function agregarPersonaAsistida(id, payload) {
  const { data } = await api.post(`/api/intervenciones/${id}/personas-asistidas`, payload);
  return data.datos;
}
