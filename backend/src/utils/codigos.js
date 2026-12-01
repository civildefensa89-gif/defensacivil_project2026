import crypto from 'node:crypto';

// Código de seguimiento aleatorio `SOL-XXXXXX` (docs/05-DATOS.md `codigo_seguimiento`, PROMPTS-IA Prompt 10).
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // sin caracteres confusos

export function generarCodigoSeguimiento() {
  const bytes = crypto.randomBytes(6);
  let codigo = '';
  for (let i = 0; i < 6; i++) codigo += ALFABETO[bytes[i] % ALFABETO.length];
  return `SOL-${codigo}`;
}
