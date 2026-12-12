import crypto from 'node:crypto';

// Hash con clave para `telefono_hash` / `dispositivo_hash` / `valor_hash` (docs/05-DATOS.md, docs/10-SEGURIDAD.md).
// `CLAVE_HASH_BUSQUEDA` env; NUNCA el dato en claro; no se reversa.
export function hashConClave(valor) {
  const clave = process.env.CLAVE_HASH_BUSQUEDA;
  if (!clave || !clave.trim()) throw new Error('Falta la variable de entorno CLAVE_HASH_BUSQUEDA.');
  const s = String(valor ?? '').trim();
  if (s === '') return null;
  return crypto.createHmac('sha256', clave.trim()).update(s).digest('hex');
}
