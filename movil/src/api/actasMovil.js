import axios from 'axios';
import { obtenerToken } from '../storage/sesionPersonal';

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export async function listarTiposEventoMovil() {
  const token = await obtenerToken();
  const { data } = await axios.get(`${API_URL}/api/tipos-evento`, { headers: { Authorization: `Bearer ${token}` } });
  return data.datos;
}
