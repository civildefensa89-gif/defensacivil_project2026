import * as SecureStore from 'expo-secure-store';

// `RF29`. Ingreso discreto del personal. `JWT` en `expo-secure-store` (`10-SEGURIDAD` §4, PROMPTS-IA Prompt 13/17).
// `no inventar`. `no secretos`. `no clave_hash`. `no datos sensibles personas asistidas`. Servidor valida permisos.
const KEY = 'sigdc.personal_token';

export async function guardarToken(token) { try { await SecureStore.setItemAsync(KEY, token); } catch { /* */ } }
export async function obtenerToken() { try { return await SecureStore.getItemAsync(KEY); } catch { return null; } }
export async function borrarToken() { try { await SecureStore.deleteItemAsync(KEY); } catch { /* */ } }
