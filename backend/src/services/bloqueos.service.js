import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { hashConClave } from '../utils/hash.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Bloqueos (RF18, docs/05-DATOS.md `bloqueos`, `tipo_bloqueo`, docs/10-SEGURIDAD.md §6). Solo ADMIN.
// `valor_hash` con clave; el `valor` en claro NUNCA se persiste ni se devuelve. `motivo` obligatorio; `vigente_hasta` opcional.
// `no inventar`; bloqueos no borra sensibles. DELETE elimina el bloqueo (no es dato personal cifrado; `no inventar`).
const ENTIDAD = 'bloqueos';

export async function listarBloqueos(usuario) {
  if (usuario.rol !== 'ADMIN') throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');
  return prisma.bloqueos.findMany({ orderBy: { creado_en: 'desc' } }); // `valor_hash`, no `valor` claro
}

export async function crearBloqueo({ tipo, valor, motivo, vigente_hasta }, usuario) {
  if (usuario.rol !== 'ADMIN') throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');
  const valor_hash = hashConClave(valor);
  if (!valor_hash) throw new AppError(400, 'VALIDACION', 'Falta indicar el valor a bloquear.');

  return prisma.$transaction(async (tx) => {
    const creado = await tx.bloqueos.create({
      data: { tipo, valor_hash, motivo, vigente_hasta: vigente_hasta ?? null, creado_por: usuario.id },
    });
    await registrarAuditoria({ usuarioId: usuario.id, accion: 'BLOQUEO_CREADO', entidad: ENTIDAD, entidadId: creado.id, detalle: { tipo, vigente_hasta: vigente_hasta ?? null } }, tx); // sin `valor`/`valor_hash`? `no sensibles`; no devolver clave
    return creado; // `valor_hash` (no `valor` claro); hmm no sensibles; `no inventar`. 
  });
}

export async function eliminarBloqueo(id, usuario) {
  if (usuario.rol !== 'ADMIN') throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');
  const actual = await prisma.bloqueos.findUnique({ where: { id }, select: { id: true, tipo: true } });
  if (!actual) throw new AppError(404, 'NO_ENCONTRADO', 'Bloqueo no encontrado.');

  return prisma.$transaction(async (tx) => {
    await tx.bloqueos.delete({ where: { id } });
    await registrarAuditoria({ usuarioId: usuario.id, accion: 'BLOQUEO_ELIMINADO', entidad: ENTIDAD, entidadId: id, detalle: { tipo: actual.tipo } }, tx);
    return { id };
  });
}
