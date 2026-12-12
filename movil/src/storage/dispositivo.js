import * as SecureStore from 'expo-secure-store';
import { randomUUID } from 'expo-crypto';

// Identificador de dispositivo guardado en `expo-secure-store` (docs/10-SEGURIDAD.md §4, PROMPTS-IA Prompt 13).
// NO es secreto de servidor; se envía a la API pública; backend lo hashea (`dispositivo_hash`); no se loguea.
const KEY = 'sigdc.dispositivo_id';

export async function obtenerDispositivoId() {
  try {
    let id = await SecureStore.getItemAsync(KEY);
    if (!id) {
      id = randomUUID();
      await SecureStore.setItemAsync(KEY, id);
    }
    return id;
  } catch {
    // si SecureStore no está disponible, no rompemos; `no inventar`
    return null;
  }
}
