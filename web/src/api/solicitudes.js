import { api } from './axios.js';

// Solicitudes internas (RF14-RF18). nombre/telefono solo roles autorizados (ADMIN/DESPACHO); no `*_enc`.
export async function listarSolicitudes(params = {}) {
  const { data } = await api.get('/api/solicitudes', { params });
  return data.datos;
}
export async function obtenerSolicitud(id) {
  const { data } = await api.get(`/api/solicitudes/${id}`);
  return data.datos;
}
export async function cambiarEstadoSolicitud(id, payload) {
  const { data } = await api.patch(`/api/solicitudes/${id}/estado`, payload);
  return data.datos;
}
export async function convertirEnActa(id, payload) {
  const { data } = await api.post(`/api/solicitudes/${id}/convertir-en-acta`, payload);
  return data.datos;
}
export async function crearSolicitudManual(payload) {
  const { data } = await api.post('/api/solicitudes', payload);
  return data.datos;
}
export async function eliminarSolicitud(id) {
  const { data } = await api.delete(`/api/solicitudes/${id}`);
  return data.datos;
}
export async function listarAlertasPendientes() {
  const { data } = await api.get('/api/solicitudes/alertas-pendientes');
  return data.datos;
}
export async function descartarAlertas(ids) {
  const { data } = await api.post('/api/solicitudes/alertas-descartar', { ids });
  return data.datos;
}
// listarTiposEvento ya está en ./tiposEvento.js
