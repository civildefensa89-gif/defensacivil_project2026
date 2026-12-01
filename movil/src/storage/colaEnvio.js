import AsyncStorage from '@react-native-async-storage/async-storage';

// Cola de envío pendiente (RF20). `no inventar`. Mínimo de datos. NO datos sensibles de personas asistidas.
// Si no hay conexión: guardar localmente, "pendiente, no recibida", enviar sola al volver la señal; borrarla al enviarla.
const KEY = 'sigdc.cola_envio';

export async function leerCola() {
  try { const raw = await AsyncStorage.getItem(KEY); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
export async function guardarCola(cola) {
  try { await AsyncStorage.setItem(KEY, JSON.stringify(cola)); } catch { /* no rompe */ }
}
export async function encolar(alerta) {
  const cola = await leerCola();
  cola.push(alerta);
  await guardarCola(cola);
  return cola;
}
export async function quitarDeCola(id) {
  const cola = await leerCola();
  const nueva = cola.filter((a) => a.id !== id);
  await guardarCola(nueva);
  return nueva;
}
