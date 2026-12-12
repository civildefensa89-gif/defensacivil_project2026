import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { registrarAuditoria } from '../utils/auditoria.js';
import { listarPersonasAsistidasDetalle } from './personasAsistidas.service.js';

// Actas (RF05-RF10, docs/05-DATOS.md `intervenciones`, `intervencion_personal`).
// Número `AAAA-NNNN` correlativo por año, generado en transacción para evitar duplicados (RF06).
// OPERADOR solo ve y edita sus propias actas. Nunca borrado físico. Auditoría de creación/edición/cierre/anulación (RF04).
const ENTIDAD = 'intervenciones';
const SELECT_ACTA = {
  id: true, numero_acta: true, fecha_hora: true, tipo_evento_id: true, descripcion: true, localidad: true,
  direccion_referencia: true, latitud: true, longitud: true, estado: true, motivo_anulacion: true,
  solicitud_id: true, registrado_por: true, canal_registro: true, creado_en: true, actualizado_en: true,
  // personas asistidas NO se incluyen aquí (RF07, Prompt 6; nunca en listados sensibles)
};

function puedeVer(usuario, acta) {
  if (usuario.rol === 'ADMIN' || usuario.rol === 'DESPACHO') return true;
  return acta.registrado_por === usuario.id; // OPERADOR: solo propias
}
function puedeEditar(usuario, acta) {
  return puedeVer(usuario, acta); // OPERADOR edita propias; ADMIN/DESPACHO editan
}
function puedeCerrarAnular(usuario) {
  return usuario.rol === 'ADMIN' || usuario.rol === 'DESPACHO';
}

async function obtenerActaBasica(id, tx = prisma) {
  const acta = await tx.intervenciones.findUnique({
    where: { id },
    select: { id: true, estado: true, registrado_por: true, numero_acta: true },
  });
  if (!acta) throw new AppError(404, 'NO_ENCONTRADO', 'Acta no encontrada.');
  return acta;
}

function sanitizarPersonal(personal = []) {
  return personal.map((p) => ({ usuario_id: p.usuario_id, funcion: p.funcion ?? null }));
}

// Verifica que los `usuario_id` del personal existan.
async function verificarPersonal(personal, tx) {
  if (!personal || personal.length === 0) return;
  const ids = [...new Set(personal.map((p) => p.usuario_id))];
  const found = await tx.usuarios.findMany({ where: { id: { in: ids } }, select: { id: true } });
  if (found.length !== ids.length) throw new AppError(400, 'VALIDACION', 'Personal interviniente inexistente.');
}

// `numero_acta` correlativo por año `AAAA-NNNN`, dentro de transacción serializable.
async function siguienteNumeroActa(tx, anio) {
  const prefijo = `${anio}-`;
  const ultima = await tx.intervenciones.findFirst({
    where: { numero_acta: { startsWith: prefijo } },
    orderBy: { numero_acta: 'desc' },
    select: { numero_acta: true },
  });
  let n = 1;
  if (ultima) {
    const parte = ultima.numero_acta.slice(prefijo.length);
    const actual = parseInt(parte, 10);
    if (Number.isFinite(actual)) n = actual + 1;
  }
  return `${prefijo}${String(n).padStart(4, '0')}`;
}

export async function crearIntervencion(datos, usuario) {
  const { personal, ...campos } = datos;

  // tipo_evento debe existir
  const tipo = await prisma.tipos_evento.findUnique({ where: { id: campos.tipo_evento_id }, select: { id: true, activo: true } });
  if (!tipo) throw new AppError(400, 'VALIDACION', 'Tipo de evento inexistente.');

  return prisma.$transaction(async (tx) => {
    await verificarPersonal(personal, tx);

    const anio = campos.fecha_hora.getUTCFullYear();
    const numero_acta = await siguienteNumeroActa(tx, anio);

    const creada = await tx.intervenciones.create({
      data: {
        numero_acta,
        fecha_hora: campos.fecha_hora,
        tipo_evento_id: campos.tipo_evento_id,
        descripcion: campos.descripcion,
        localidad: campos.localidad,
        direccion_referencia: campos.direccion_referencia ?? null,
        latitud: campos.latitud ?? null,
        longitud: campos.longitud ?? null,
        canal_registro: campos.canal_registro ?? 'WEB',
        registrado_por: usuario.id,
        estado: 'ABIERTA',
        personal: personal?.length
          ? { create: sanitizarPersonal(personal) }
          : undefined,
      },
      select: SELECT_ACTA,
    });

    const personalCreado = await tx.intervencion_personal.findMany({ where: { intervencion_id: creada.id } });

    await registrarAuditoriaSegura(tx, {
      usuarioId: usuario.id, accion: 'ACTA_CREADA', entidad: ENTIDAD, entidadId: creada.id,
      detalle: { numero_acta, tipo_evento_id: campos.tipo_evento_id, canal_registro: campos.canal_registro ?? 'WEB' },
    });

    return { ...creada, personal: personalCreado };
  }, { isolationLevel: 'Serializable' });
}

export async function listarIntervenciones(query, usuario) {
  const { page, limit, fecha_desde, fecha_hasta, tipo_evento_id, localidad, estado, operador, orden = 'desc' } = query;
  const where = {};

  // OPERADOR solo busca dentro de sus propias actas; ignora filtro `operador`. ADMIN/DESPACHO pueden filtrar.
  if (usuario.rol === 'OPERADOR') {
    where.registrado_por = usuario.id;
  } else if (operador) {
    where.registrado_por = operador;
  }

  // Buscador histórico (RF23): rango de fechas, tipo, localidad, estado.
  if (fecha_desde || fecha_hasta) {
    where.fecha_hora = {};
    if (fecha_desde) where.fecha_hora.gte = fecha_desde;
    if (fecha_hasta) where.fecha_hora.lte = fecha_hasta;
  }
  if (tipo_evento_id) where.tipo_evento_id = tipo_evento_id;
  if (localidad) where.localidad = { contains: localidad, mode: 'insensitive' }; // sin datos sensibles
  if (estado) where.estado = estado;

  const skip = (page - 1) * limit;
  const [total, datos] = await prisma.$transaction([
    prisma.intervenciones.count({ where }),
    prisma.intervenciones.findMany({
      where, skip, take: limit, orderBy: { fecha_hora: orden }, select: SELECT_ACTA,
      // sin personas asistidas; sin sensibles
    }),
  ]);

  return { datos, paginacion: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

export async function obtenerIntervencion(id, usuario) {
  const acta = await prisma.intervenciones.findUnique({
    where: { id }, select: { ...SELECT_ACTA, personal: true, tipo_evento: true },
  });
  if (!acta) throw new AppError(404, 'NO_ENCONTRADO', 'Acta no encontrada.');
  if (!puedeVer(usuario, acta)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso para ver esta acta.'); // OPERADOR solo propias

  // Personas asistidas descifradas SOLO en el detalle del acta y para roles autorizados; nunca en listados (RF07, docs/10-SEGURIDAD).
  const personas_asistidas = await listarPersonasAsistidasDetalle(id, usuario);
  return { ...acta, personas_asistidas };
}

export async function actualizarIntervencion(id, datos, usuario) {
  return prisma.$transaction(async (tx) => {
    const actual = await tx.intervenciones.findUnique({ where: { id }, select: { id: true, estado: true, registrado_por: true } });
    if (!actual) throw new AppError(404, 'NO_ENCONTRADO', 'Acta no encontrada.');
    if (!puedeEditar(usuario, actual)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso para editar esta acta.');
    if (actual.estado !== 'ABIERTA') throw new AppError(400, 'VALIDACION', 'Solo se puede editar un acta abierta.');

    const { personal, ...campos } = datos;

    if (campos.tipo_evento_id) {
      const tipo = await tx.tipos_evento.findUnique({ where: { id: campos.tipo_evento_id }, select: { id: true } });
      if (!tipo) throw new AppError(400, 'VALIDACION', 'Tipo de evento inexistente.');
    }
    await verificarPersonal(personal, tx);

    const actualizada = await tx.intervenciones.update({ where: { id }, data: campos, select: SELECT_ACTA });

    if (personal) {
      await tx.intervencion_personal.deleteMany({ where: { intervencion_id: id } });
      if (personal.length) {
        await tx.intervencion_personal.createMany({ data: sanitizarPersonal(personal).map((p) => ({ intervencion_id: id, ...p })) });
      }
    }

    const personalFinal = await tx.intervencion_personal.findMany({ where: { intervencion_id: id } });

    await registrarAuditoriaSegura(tx, {
      usuarioId: usuario.id, accion: 'ACTA_EDITADA', entidad: ENTIDAD, entidadId: id,
      detalle: { campos: Object.keys(campos), numero_acta: actualizada.numero_acta },
    });

    return { ...actualizada, personal: personalFinal };
  });
}

export async function cerrarIntervencion(id, usuario) {
  const actual = await obtenerActaBasica(id);
  if (!puedeCerrarAnular(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso para cerrar actas.'); // DESPACHO/ADMIN
  if (actual.estado === 'ANULADA') throw new AppError(400, 'VALIDACION', 'No se puede cerrar un acta anulada.');
  if (actual.estado === 'CERRADA') return prisma.intervenciones.findUnique({ where: { id }, select: SELECT_ACTA });

  return prisma.$transaction(async (tx) => {
    const cerrada = await tx.intervenciones.update({ where: { id }, data: { estado: 'CERRADA' }, select: SELECT_ACTA });
    await registrarAuditoriaSegura(tx, { usuarioId: usuario.id, accion: 'ACTA_CERRADA', entidad: ENTIDAD, entidadId: id, detalle: { numero_acta: cerrada.numero_acta } });
    return cerrada;
  });
}

export async function anularIntervencion(id, motivoAnulacion, usuario) {
  const actual = await obtenerActaBasica(id);
  if (!puedeCerrarAnular(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso para anular actas.'); // DESPACHO/ADMIN
  if (actual.estado === 'ANULADA') throw new AppError(400, 'VALIDACION', 'El acta ya está anulada.');

  return prisma.$transaction(async (tx) => {
    const anulada = await tx.intervenciones.update({
      where: { id }, data: { estado: 'ANULADA', motivo_anulacion: motivoAnulacion }, select: SELECT_ACTA,
    });
    await registrarAuditoriaSegura(tx, { usuarioId: usuario.id, accion: 'ACTA_ANULADA', entidad: ENTIDAD, entidadId: id, detalle: { numero_acta: anulada.numero_acta } }); // motivo no sensible pero no se audita en detalle
    return anulada;
  });
}

// Auditoría dentro de la misma transacción: si falla, todo se revierte (RF04, `10-SEGURIDAD`).
async function registrarAuditoriaSegura(tx, datos) {
  await registrarAuditoria(datos, tx);
}
