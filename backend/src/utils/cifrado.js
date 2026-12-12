import crypto from 'node:crypto';

// Cifrado a nivel de campo con AES-256-GCM (docs/10-SEGURIDAD.md §1-2, docs/05-DATOS.md `*_enc`).
// Clave de `CLAVE_CIFRADO_DATOS` (32 bytes en base64). NUNCA en código/repo; `.env` no se commitea.
// Formato de salida: "enc:v1:<iv>:<authTag>:<ciphertext>" (base64). `enc:v1:...`.
// Datos sensibles: nombre, dni, estado de salud, observaciones (personas_asistidas); etc.
// La auditoría no debe guardar datos sensibles descifrados. Nunca en listados.

const ALGORITMO = 'aes-256-gcm';
const PREFIJO = 'enc:v1';
const LONGITUD_CLAVE = 32; // AES-256
const LONGITUD_IV = 12; // recomendado GCM

export function esCifrado(valor) {
  return typeof valor === 'string' && valor.startsWith(`${PREFIJO}:`);
}

function obtenerClave() {
  const raw = process.env.CLAVE_CIFRADO_DATOS;
  if (!raw || !raw.trim()) {
    throw new Error('Falta la variable de entorno CLAVE_CIFRADO_DATOS.');
  }
  const key = Buffer.from(raw.trim(), 'base64');
  if (key.length !== LONGITUD_CLAVE) {
    throw new Error('CLAVE_CIFRADO_DATOS debe ser 32 bytes en base64 (AES-256).');
  }
  return key;
}

// `cifrar(null)` -> null; campo vacío se trata como no presente. No cifra datos ya cifrados.
export function cifrar(texto) {
  if (texto === null || texto === undefined) return null;
  const s = String(texto);
  if (s === '') return null;
  if (esCifrado(s)) return s; // idempotente, no re-cifrar

  const iv = crypto.randomBytes(LONGITUD_IV);
  const cipher = crypto.createCipheriv(ALGORITMO, obtenerClave(), iv);
  const ciphertext = Buffer.concat([cipher.update(s, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return `${PREFIJO}:${iv.toString('base64')}:${authTag.toString('base64')}:${ciphertext.toString('base64')}`;
}

// `descifrar(null)` -> null. Lanza si el dato NO tiene formato `enc:v1:` o si fue alterado (GCM auth).
export function descifrar(valor) {
  if (valor === null || valor === undefined) return null;
  if (typeof valor !== 'string') throw new Error('Valor cifrado inválido.');
  if (!esCifrado(valor)) throw new Error('El valor no tiene formato cifrado enc:v1.');

  const partes = valor.split(':');
  // enc:v1:<iv>:<authTag>:<ciphertext>
  if (partes.length !== 5) throw new Error('Valor cifrado inválido.');
  const [, , ivB64, tagB64, dataB64] = partes;

  try {
    const iv = Buffer.from(ivB64, 'base64');
    const authTag = Buffer.from(tagB64, 'base64');
    const ciphertext = Buffer.from(dataB64, 'base64');
    const decipher = crypto.createDecipheriv(ALGORITMO, obtenerClave(), iv);
    decipher.setAuthTag(authTag);
    const plaintext = Buffer.concat([decipher.update(ciphertext), decipher.final()]);
    return plaintext.toString('utf8');
  } catch {
    // dato alterado / authTag inválido / clave incorrecta -> no revelar detalle
    throw new Error('No se pudo descifrar: dato alterado o clave incorrecta.');
  }
}
