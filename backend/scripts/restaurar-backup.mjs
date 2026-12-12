// Descifrar un backup `enc:v1:iv:tag:data` (AES-256-GCM) para restaurar. `no inventar`. `no secretos`.
// Uso: node scripts/restaurar-backup.mjs <archivo.sql.enc> <salida.sql>
// Clave `BACKUP_CIFRADO_CLAVE` (fallback CLAVE_CIFRADO_DATOS); NO la imprimas. Restaurar con `psql` a base nueva. Ver docs/restaurar-backup.md.
import crypto from 'node:crypto';
import fs from 'node:fs';

const [, , entrada, salida] = process.argv;
if (!entrada || !salida) { console.error('Uso: node scripts/restaurar-backup.mjs <archivo.sql.enc> <salida.sql>'); process.exit(1); }

const raw = process.env.BACKUP_CIFRADO_CLAVE ?? process.env.CLAVE_CIFRADO_DATOS;
if (!raw || !raw.trim()) { console.error('Falta BACKUP_CIFRADO_CLAVE.'); process.exit(1); }
const key = Buffer.from(raw.trim(), 'base64');
if (key.length !== 32) { console.error('Clave debe ser 32 bytes base64.'); process.exit(1); }

const contenido = fs.readFileSync(entrada);
// formato `enc:v1:<ivB64>:<tagB64>:<dataB64>` ; el prefijo `enc:v1:` + base64 rest
const str = contenido.toString('utf8');
const m = str.match(/^enc:v1:(.+)$/s);
if (!m) { console.error('Archivo sin formato enc:v1.'); process.exit(1); }
const [ivB64, tagB64, dataB64] = m[1].split(':');

const iv = Buffer.from(ivB64, 'base64');
const tag = Buffer.from(tagB64, 'base64');
const data = Buffer.from(dataB64, 'base64');
const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
decipher.setAuthTag(tag);
const sql = Buffer.concat([decipher.update(data), decipher.final()]);

fs.writeFileSync(salida, sql);
console.log('OK: SQL descifrado escrito (sin imprimir contenido). Restaurá con psql a una base nueva.');
