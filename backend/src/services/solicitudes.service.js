import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { cifrar, descifrar } from '../utils/cifrado.js';
import { hashConClave } from '../utils/hash.js';
import { generarCodigoSeguimiento } from '../utils/codigos.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Gestión interna de solicitudes (RF14-RF18, docs/02-REQUERIMIENTOS, docs/05-DATOS, docs/10-SEGURIDAD).
// Bandeja ordenada por urgencia + fecha. Flujo `estado_solicitud`. `motivo_descarte`. `nombre`/`telefono` descifrados
// solo roles autorizados; NUNCA en auditoría. `no inventar`.
const ENTIDAD = 'solicitudes_ciudadanas';

// Flujo permitido (RF15): RECIBIDA → EN_VERIFICACION → CONFIRMADA|DESCARTADA → ATENDIDA. No saltos.
const TRANSICIONES = {
  RECIBIDA: ['EN_VERIFICACION'],
  EN_VERIFICACION: ['CONFIRMADA', 'DESCARTADA'],
  CONFIRMADA: ['ATENDIDA'],
  DESCARTADA: ['ATENDIDA'],
  ATENDIDA: [],
};

function puedeGestionar(usuario) { return usuario.rol === 'ADMIN' || usuario.rol === 'DESPACHO'; }
function puedeVer(usuario) { return puedeGestionar(usuario) || usuario.rol === 'OPERADOR'; } // OPERADOR solo lectura

// `prioridad` enum BAJA/MEDIA/ALTA + `hay_personas_en_riesgo` para urgencia. orden hay_personas_en_riesgo desc, prioridad, creado_en.
const ORDEN_URGENCIA = [
  { hay_personas_en_riesgo: 'desc' },
  { prioridad: 'desc' },
  { creado_en: 'asc' },
];

const SELECT_BASE = {
  id: true, codigo_seguimiento: true, tipo_emergencia: true, descripcion: true, localidad: true, direccion: true,
  latitud: true, longitud: true, hay_personas_en_riesgo: true, prioridad: true, estado: true, motivo_descarte: true,
  canal_origen: true, verificado_por: true, verificado_en: true, creado_en: true, nombre_enc: true, telefono_enc: true,
};

function publicar(s, usuario) {
  const { nombre_enc, telefono_enc, ...resto } = s;
  const out = { ...resto };
  // `nombre`/`telefono` descifrados SOLO roles autorizados (ADMIN/DESPACHO); no en `GET` público; no en listados de OPERADOR sensibles.
  if (puedeGestionar(usuario)) {
    out.nombre = nombre_enc ? descifrar(nombre_enc) : null;
    out.telefono = telefono_enc ? descifrar(telefono_enc) : null;
  }
  return out; // nunca devolver nombre_enc/telefono_enc/clave_hash
}

async function registrarAuditSegura(tx, datos) {
  await registrarAuditoria(datos, tx); // dentro de transacción
}

export async function listarSolicitudes(query, usuario) {
  if (!puedeVer(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');
  const { estado, tipo, fecha_desde, fecha_hasta, page, limit } = query;

  const where = {};
  if (estado) where.estado = estado;
  if (tipo) where.tipo_emergencia = tipo;
  if (fecha_desde || fecha_hasta) {
    where.creado_en = {};
    if (fecha_desde) where.creado_en.gte = fecha_desde;
    if (fecha_hasta) where.creado_en.lte = fecha_hasta;
  }

  const skip = (page - 1) * limit;
  const [total, datos] = await prisma.$transaction([
    prisma.solicitudes_ciudadanas.count({ where }),
    prisma.solicitudes_ciudadanas.findMany({ where, skip, take: limit, orderBy: ORDEN_URGENCIA, select: SELECT_BASE }),
  ]);

  return { datos: datos.map((s) => publicar(s, usuario)), paginacion: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) } };
}

export async function obtenerSolicitud(id, usuario) {
  if (!puedeVer(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');
  const s = await prisma.solicitudes_ciudadanas.findUnique({ where: { id }, select: SELECT_BASE });
  if (!s) throw new AppError(404, 'NO_ENCONTRADO', 'Solicitud no encontrada.');
  return publicar(s, usuario);
}

export async function cambiarEstado(id, { estado, motivo_descarte }, usuario) {
  if (!puedeGestionar(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');

  return prisma.$transaction(async (tx) => {
    const actual = await tx.solicitudes_ciudadanas.findUnique({ where: { id }, select: { id: true, estado: true, codigo_seguimiento: true } });
    if (!actual) throw new AppError(404, 'NO_ENCONTRADO', 'Solicitud no encontrada.');

    const permitidas = TRANSICIONES[actual.estado] ?? [];
    if (!permitidas.includes(estado)) {
      throw new AppError(400, 'VALIDACION', `Transición no permitida: ${actual.estado} -> ${estado}.`);
    }
    if (estado === 'DESCARTADA' && (!motivo_descarte || !motivo_descarte.trim())) {
      throw new AppError(400, 'VALIDACION', 'Falta indicar el motivo de descarte.'); // `motivo_descarte` obligatorio
    }

    const data = { estado };
    if (estado === 'DESCARTADA') data.motivo_descarte = motivo_descarte.trim();
    if (estado === 'EN_VERIFICACION' || estado === 'CONFIRMADA') { data.verificado_por = usuario.id; data.verificado_en = new Date(); }

    const actualizada = await tx.solicitudes_ciudadanas.update({ where: { id }, data, select: SELECT_BASE });

    await registrarAuditSegura(tx, {
      usuarioId: usuario.id, accion: 'SOLICITUD_ESTADO_CAMBIADO', entidad: ENTIDAD, entidadId: id,
      detalle: { de: actual.estado, a: estado, codigo_seguimiento: actual.codigo_seguimiento }, // sin datos sensibles; no motivo con datos
    });

    return publicar(actualizada, usuario);
  });
}

export async function crearSolicitudManual(datos, usuario) {
  if (!puedeGestionar(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.'); // DESPACHO/ADMIN
  const { tipo_emergencia, descripcion, localidad, direccion, latitud, longitud, nombre, telefono, hay_personas_en_riesgo, canal_origen } = datos;

  let codigo;
  for (let i = 0; i < 5; i++) { codigo = generarCodigoSeguimiento(); if (!(await prisma.solicitudes_ciudadanas.findUnique({ where: { codigo_seguimiento: codigo }, select: { id: true } }))) break; }

  return prisma.$transaction(async (tx) => {
    const creada = await tx.solicitudes_ciudadanas.create({
      data: {
        codigo_seguimiento: codigo,
        nombre_enc: cifrar(nombre),
        telefono_enc: cifrar(telefono),
        telefono_hash: hashConClave(telefono),
        dispositivo_hash: null,
        tipo_emergencia, descripcion, localidad: localidad ?? null, direccion: direccion ?? null,
        latitud: latitud ?? null, longitud: longitud ?? null, hay_personas_en_riesgo,
        canal_origen, estado: 'RECIBIDA',
      },
      select: SELECT_BASE,
    });
    await registrarAuditSegura(tx, { usuarioId: usuario.id, accion: 'SOLICITUD_CREADA', entidad: ENTIDAD, entidadId: creada.id, detalle: { tipo_emergencia, canal_origen, hay_personas_en_riesgo } });
    return publicar(creada, usuario);
  });
}

// Convertir en acta (RF16): crea acta vinculada (`solicitud_id`) con datos de la solicitud. Requiere `CONFIRMADA`. `no inventar`.
export async function convertirEnActa(id, { tipo_evento_id }, usuario) {
  if (!puedeGestionar(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.'); // DESPACHO/ADMIN

  return prisma.$transaction(async (tx) => {
    const s = await tx.solicitudes_ciudadanas.findUnique({ where: { id } });
    if (!s) throw new AppError(404, 'NO_ENCONTRADO', 'Solicitud no encontrada.');
    if (s.estado !== 'CONFIRMADA') throw new AppError(400, 'VALIDACION', 'Solo se convierte en acta una solicitud CONFIRMADA.');

    const tipo = await tx.tipos_evento.findUnique({ where: { id: tipo_evento_id }, select: { id: true } });
    if (!tipo) throw new AppError(400, 'VALIDACION', 'Tipo de evento inexistente.');

    // número `AAAA-NNNN` correlativo por año, transacción serializable (RF06; mismo `intervenciones`).
    const anioActa = new Date().getUTCFullYear();
    const prefijo = `${anioActa}-`;
    const ultima = await tx.intervenciones.findFirst({ where: { numero_acta: { startsWith: prefijo } }, orderBy: { numero_acta: 'desc' }, select: { numero_acta: true } });
    let n = 1; if (ultima) { const a = parseInt(ultima.numero_acta.slice(prefijo.length), 10); if (Number.isFinite(a)) n = a + 1; }
    const numero_acta = `${prefijo}${String(n).padStart(4, '0')}`;

    const acta = await tx.intervenciones.create({
      data: {
        numero_acta,
        fecha_hora: s.creado_en, // momento del hecho = recepción de la solicitud (docs/02-REQUERIMIENTOS RF05); `no inventar`
        tipo_evento_id,
        descripcion: s.descripcion,
        localidad: s.localidad ?? '', // `localidad` NOT NULL en acta; `no inventar`, vacío si la solicitud no la trae
        direccion_referencia: s.direccion ?? null,
        latitud: s.latitud, longitud: s.longitud,
        estado: 'ABIERTA',
        solicitud_id: s.id, // vinculada (RF16, `solicitud_id` unique)
        registrado_por: usuario.id,
        canal_registro: 'WEB', // `canal_registro` WEB|MOVIL del registro del acta; personal carga web; `no inventar` desde `canal_origen`
      },
    });

    await registrarAuditSegura(tx, { usuarioId: usuario.id, accion: 'ACTA_CREADA', entidad: 'intervenciones', entidadId: acta.id, detalle: { numero_acta, solicitud_id: s.id } });
    await registrarAuditSegura(tx, { usuarioId: usuario.id, accion: 'SOLICITUD_CONVERTIDA_EN_ACTA', entidad: ENTIDAD, entidadId: s.id, detalle: { numero_acta, intervencion_id: acta.id } });

    return { intervencion: acta, solicitud_id: s.id };
  }, { isolationLevel: 'Serializable' });
}

// Eliminación física (solo ADMIN). Si ya fue convertida en acta, el vínculo
// `intervenciones.solicitud_id` impide borrarla: devolvemos un error claro.
export async function eliminarSolicitud(id, usuario) {
  if (usuario.rol !== 'ADMIN') throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');

  const actual = await prisma.solicitudes_ciudadanas.findUnique({
    where: { id },
    select: { id: true, codigo_seguimiento: true, estado: true, intervencion: { select: { id: true } } },
  });
  if (!actual) throw new AppError(404, 'NO_ENCONTRADO', 'Solicitud no encontrada.');
  if (actual.intervencion.length > 0) {
    throw new AppError(409, 'CONFLICTO', 'No se puede eliminar: la solicitud ya fue convertida en acta.');
  }

  return prisma.$transaction(async (tx) => {
    await tx.solicitudes_ciudadanas.delete({ where: { id } });
    await registrarAuditSegura(tx, {
      usuarioId: usuario.id, accion: 'SOLICITUD_ELIMINADA', entidad: ENTIDAD, entidadId: id,
      detalle: { codigo_seguimiento: actual.codigo_seguimiento, estado: actual.estado },
    });
    return { id };
  });
}

// Cierre compartido de la alerta entre dispositivos. El estado "descartada" se guarda en
// `auditoria` (accion ALERTA_DESCARTADA), sin migraciones: cualquier dispositivo que consulte
// `alertas-pendientes` deja de ver/es sonar esas solicitudes. Ventana de 1 hora igual que el polling.
const VENTANA_ALERTA_MS = 60 * 60 * 1000;
const ACCION_ALERTA_DESCARTADA = 'ALERTA_DESCARTADA';

export async function listarAlertasPendientes(usuario) {
  if (!puedeVer(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');
  const desde = new Date(Date.now() - VENTANA_ALERTA_MS);
  const descartadas = await prisma.auditoria.findMany({
    where: { accion: ACCION_ALERTA_DESCARTADA, entidad: ENTIDAD, fecha: { gte: desde } },
    select: { entidad_id: true },
    distinct: ['entidad_id'],
  });
  const datos = await prisma.solicitudes_ciudadanas.findMany({
    where: { creado_en: { gte: desde }, id: { notIn: descartadas.map((d) => d.entidad_id) } },
    take: 100,
    orderBy: ORDEN_URGENCIA,
    select: SELECT_BASE,
  });
  return datos.map((s) => publicar(s, usuario));
}

export async function descartarAlertas(ids, usuario) {
  if (!puedeVer(usuario)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.');
  const desde = new Date(Date.now() - VENTANA_ALERTA_MS);
  const existentes = await prisma.solicitudes_ciudadanas.findMany({
    where: { id: { in: ids }, creado_en: { gte: desde } },
    select: { id: true },
  });
  await prisma.$transaction(
    existentes.map(({ id }) => registrarAuditoria({
      usuarioId: usuario.id,
      accion: ACCION_ALERTA_DESCARTADA,
      entidad: ENTIDAD,
      entidadId: id,
    })),
  );
  return { descartadas: existentes.map((e) => e.id) };
}
