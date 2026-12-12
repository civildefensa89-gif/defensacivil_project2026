import { api } from './axios.js';

// Público canal ciudadano. Sin auth. POST /api/publico/solicitudes; GET estado solo.
export async function enviarAlertaPublica(payload) {
  const { data } = await api.post('/api/publico/solicitudes', payload);
  return data.datos; // { codigo_seguimiento, estado, fecha }
}
export async function consultarEstadoPublico(codigo) {
  const { data } = await api.get(`/api/publico/solicitudes/${encodeURIComponent(codigo)}`);
  return data.datos; // { estado, fecha }
}
