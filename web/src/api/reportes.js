import { api } from './axios.js';

// Reportes (RF24-RF27). `GET /api/reportes/estadisticas`. PDF/Excel descarga.
export async function obtenerEstadisticas(params = {}) {
  const { data } = await api.get('/api/reportes/estadisticas', { params });
  return data.datos;
}
// URLs de descarga con token; `no inventar`. `VITE_API_URL`.
export const urlDescarga = (ruta, params = {}) => {
  const base = api.defaults.baseURL ?? '';
  const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v != null && v !== '').map(([k, v]) => [k, String(v)])).toString();
  return `${base}${ruta}${qs ? '?' + qs : ''}`;
};
