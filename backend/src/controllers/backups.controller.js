import { prisma } from '../config/prisma.js';

// GET /api/backups — solo ADMIN (`02-RF28`, `10-SEGURIDAD` §8). `backups_log`. `no inventar`. sin secretos.
export async function listarBackups(req, res, next) {
  try {
    const datos = await prisma.backups_log.findMany({ orderBy: { fecha: 'desc' } });
    return res.status(200).json({ ok: true, datos });
  } catch (e) { return next(e); }
}
