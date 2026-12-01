import axios from 'axios';
import { obtenerToken } from '../storage/sesionPersonal';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// `RF29`. Personal `ADMIN/DESPACHO/OPERADOR`. `POST /api/auth/login`. token `expo-secure-store`. 
// `no inventar`. `no clave_hash`. Servidor valida permisos; ocultar pantallas no es seguridad.
export async function loginPersonal(usuario, clave) {
  const { data } = await axios.post(`${API_URL}/api/auth/login`, { usuario, clave });
  return data.datos; // { token, usuario }; no `clave_hash`
}

// Nueva acta desde el celular reutilizando API de actas `POST /api/intervenciones`. `RF29`. `no inventar`.
export async function crearActaMovil(payload) {
  const token = await obtenerToken();
  const { data } = await axios.post(`${API_URL}/api/intervenciones`, { ...payload, canal_registro: 'MOVIL' }, { headers: { Authorization: `Bearer ${token}` } });
  return data.datos;
}
