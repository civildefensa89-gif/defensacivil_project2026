import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Catálogo `tipos_evento` (RF09). Lectura para personal; creación solo ADMIN (PROMPTS-IA Prompt 5 + 02-RF09).
export async function listarTiposEvento() {
  return prisma.tipos_evento.findMany({ where: { activo: true }, orderBy: { nombre: 'asc' } });
}

export async function crearTipoEvento(nombre, adminId) {
  const existente = await prisma.tipos_evento.findFirst({ where: { nombre }, select: { id: true } });
  if (existente) throw new AppError(400, 'VALIDACION', 'Ya existe un tipo de evento con ese nombre.');

  try {
    const creado = await prisma.tipos_evento.create({ data: { nombre, activo: true } });
    await registrarAuditoriaSegura({ usuarioId: adminId, accion: 'TIPO_EVENTO_CREADO', entidad: 'tipos_evento', entidadId: creado.id, detalle: { nombre } });
    return creado;
  } catch (error) {
    if (error?.code === 'P2002') throw new AppError(400, 'VALIDACION', 'Ya existe un tipo de evento con ese nombre.');
    throw error;
  }
}

async function registrarAuditoriaSegura(datos) {
  try { await registrarAuditoria(datos); } catch (e) { console.error('No se pudo registrar auditoría.', e instanceof Error ? e.message : e); }
}
