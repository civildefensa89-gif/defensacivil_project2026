import axios from 'axios';
import { obtenerDispositivoId } from '../storage/dispositivo.js';

// URL de la API configurable por entorno. `EXPO_PUBLIC_API_URL`. NINGÚN secreto en la app. `no inventar`.
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

const TELEFONO_DC = process.env.EXPO_PUBLIC_TELEFONO_DEFENSA_CIVIL ?? '[TELEFONO_DEFENSA_CIVIL]';
export { TELEFONO_DC };

// POST /api/publico/solicitudes (RF11). `canal_origen=APP`. `no inventar`. CAPTCHA no aplica en APP (solo WEB). 
export async function enviarAlerta(payload) {
  const dispositivo = await obtenerDispositivoId();
  const { data } = await axios.post(`${API_URL}/api/publico/solicitudes`, { ...payload, canal_origen: 'APP', dispositivo });
  return data.datos; // { codigo_seguimiento, estado, fecha }; sin datos personales en respuesta
}

// GET /api/publico/solicitudes/:codigo -> SOLO estado + fecha.
export async function consultarEstado(codigo) {
  const { data } = await axios.get(`${API_URL}/api/publico/solicitudes/${encodeURIComponent(codigo)}`);
  return data.datos;
}
