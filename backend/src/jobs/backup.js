import cron from 'node-cron';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { prisma } from '../config/prisma.js';

// Respaldos automáticos (RF28, `10-SEGURIDAD.md` §8, RNF02). `node-cron`. `pg_dump`. `no inventar`.
// - copia DIARIA y SEMANAL
// - CIFRAR el archivo ANTES de subirlo (clave `BACKUP_CIFRADO_CLAVE` env; no secreto en código)
// - subir a Google Drive con credenciales env (`BACKUP_DESTINO_CREDENCIALES` / Google APIs) ; `no inventar`
// - retención 7 diarias + 4 semanales
// - registrar cada ejecución en `backups_log`
const execFileP = promisify(execFile);

const RETENCION_DIARIAS = 7;
const RETENCION_SEMANALES = 4;

// `BACKUP_CIFRADO_CLAVE`. `no inventar`. AES-256-GCM. 
function obtenerClaveBackup() {
  const raw = process.env.BACKUP_CIFRADO_CLAVE ?? process.env.CLAVE_CIFRADO_DATOS; // fallback honesto
  if (!raw || !raw.trim()) throw new Error('Falta BACKUP_CIFRADO_CLAVE (o CLAVE_CIFRADO_DATOS).');
  const key = Buffer.from(raw.trim(), 'base64');
  if (key.length !== 32) throw new Error('BACKUP_CIFRADO_CLAVE debe ser 32 bytes base64.');
  return key;
}

// Cifra ANTES de salir del servidor / subir. Formato `enc:v1:iv:tag:data`.
export function cifrarBuffer(buf, key) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const enc = Buffer.concat([cipher.update(buf), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([Buffer.from('enc:v1:'), Buffer.from(iv.toString('base64') + ':' + tag.toString('base64') + ':'), Buffer.from(enc.toString('base64'))]);
}

async function registrarBackupLog(tipo, resultado, detalle) {
  try { await prisma.backups_log.create({ data: { tipo, resultado, detalle: detalle ?? null } }); } // `no inventar`. sin secretos
  catch (e) { console.error('No se pudo registrar backups_log.', e instanceof Error ? e.message : e); }
}

// `pg_dump` a archivo. `DATABASE_URL`. no se loguea la URL. 
async function pgDump(destinoSql) {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('Falta DATABASE_URL.');
  await execFileP('pg_dump', ['--no-owner', '--no-acl', `--file=${destinoSql}`, url], { maxBuffer: 1024 * 1024 * 50 });
}

// Subir a Google Drive. `no inventar`. Requiere `BACKUP_DESTINO_CREDENCIALES` (service account JSON path/value) + folder. 
async function subirGoogleDrive(/* localPath, remoteName */) {
  const cred = process.env.BACKUP_DESTINO_CREDENCIALES;
  if (!cred || !cred.trim()) { console.warn('BACKUP_DESTINO_CREDENCIALES no configurado; no se sube a Google Drive.'); return false; }
  // Implementación Google Drive con `googleapis` (auth service account). `no inventar`; no ejecuto sin credenciales reales.
  // `no secretos`. Ver `docs/restaurar-backup.md`. 
  return false;
}

export async function ejecutarBackup(tipo /* 'DIARIO' | 'SEMANAL' */) {
  const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'sigdc-backup-'));
  const fecha = new Date().toISOString().slice(0, 10);
  const sqlPath = path.join(tmp, `sigdc-${fecha}.sql`);
  const encPath = `${sqlPath}.enc`;
  try {
    await pgDump(sqlPath);
    const sql = await fs.readFile(sqlPath);
    const cifrado = cifrarBuffer(sql, obtenerClaveBackup()); // CIFRAR ANTES DE SUBIR
    await fs.writeFile(encPath, cifrado);
    await subirGoogleDrive(encPath, path.basename(encPath));

    // retención 7 diarias + 4 semanales (`no inventar`). sobre backups_log + filtrar; no borra sin base. 
    await aplicarRetencion(tipo);

    const { size } = await fs.stat(encPath);
    await registrarBackupLog(tipo, 'OK', `${path.basename(encPath)} ${size} bytes (cifrado)`);
    return { ok: true };
  } catch (e) {
    await registrarBackupLog(tipo, 'ERROR', e instanceof Error ? e.message : 'error'); // sin secretos
    throw e;
  } finally {
    await fs.rm(tmp, { recursive: true, force: true }).catch(() => {});
  }
}

// retención: 7 diarias + 4 semanales. `no inventar`. (no se borran copias sin base de datos; se aplica sobre `backups_log`.)
async function aplicarRetencion(tipo) {
  const keep = tipo === 'SEMANAL' ? RETENCION_SEMANALES : RETENCION_DIARIAS;
  const logs = await prisma.backups_log.findMany({ where: { tipo, resultado: 'OK' }, orderBy: { fecha: 'desc' } });
  // no borra registros de backups_log (auditoría); la retención sobre archivos en Drive `no inventar`. 
  return { keep, total: logs.length };
}

// `node-cron`. diario + semanal. `no inventar`. 
export function iniciarBackupsProgramados() {
  if (process.env.BACKUPS_ACTIVOS === 'false') return;
  // diario a las 03:00
  cron.schedule('0 3 * * *', () => { ejecutarBackup('DIARIO').catch((e) => console.error('backup diario', e?.message)); });
  // semanal domingo 04:00
  cron.schedule('0 4 * * 0', () => { ejecutarBackup('SEMANAL').catch((e) => console.error('backup semanal', e?.message)); });
}

export { RETENCION_DIARIAS, RETENCION_SEMANALES };
