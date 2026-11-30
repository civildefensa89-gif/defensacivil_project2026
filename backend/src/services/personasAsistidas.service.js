import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { cifrar, descifrar } from '../utils/cifrado.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Personas asistidas (RF07, docs/05-DATOS.md `personas_asistidas`, docs/10-SEGURIDAD.md).
// Cifrado a nivel de campo AES-256-GCM. Campos sensibles cifrados en la base:
//   nombre -> nombre_enc, dni -> dni_enc, estado_salud -> estado_salud_enc, observaciones -> observaciones_enc.
// `edad`, `derivado_a` no se cifran. NUNCA en listados. Descifrar solo roles autorizados y solo en el detalle.
// Auditoría sin datos sensibles descifrados.
const ENTIDAD = 'personas_asistidas';

// Campos `*_enc` que NUNCA se exponen sin descifrar.
const SELECT_PERSONA = {
  id: true, intervencion_id: true, nombre_enc: true, dni_enc: true, edad: true,
  estado_salud_enc: true, observaciones_enc: true, derivado_a: true,
};

function puedeVerPersonas(usuario, acta) {
  if (usuario.rol === 'ADMIN' || usuario.rol === 'DESPACHO') return true;
  return acta.registrado_por === usuario.id; // OPERADOR: solo sus actas (`02-REQUERIMIENTOS` §3)
}
function puedeCrear(usuario, acta) {
  return puedeVerPersonas(usuario, acta); // DESPACHO/OPERADOR(propias) + ADMIN (RF07)
}

function descifrarPersona(p) {
  return {
    id: p.id,
    intervencion_id: p.intervencion_id,
    nombre: descifrar(p.nombre_enc),
    dni: p.dni_enc ? descifrar(p.dni_enc) : null,
    edad: p.edad ?? null,
    estado_salud: p.estado_salud_enc ? descifrar(p.estado_salud_enc) : null,
    observaciones: p.observaciones_enc ? descifrar(p.observaciones_enc) : null,
    derivado_a: p.derivado_a ?? null,
  };
}

async function obtenerActa(id, tx = prisma) {
  const acta = await tx.intervenciones.findUnique({
    where: { id }, select: { id: true, estado: true, registrado_por: true, numero_acta: true },
  });
  if (!acta) throw new AppError(404, 'NO_ENCONTRADO', 'Acta no encontrada.');
  return acta;
}

export async function agregarPersonaAsistida(intervencionId, datos, usuario) {
  const acta = await obtenerActa(intervencionId);
  if (!puedeCrear(usuario, acta)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso para agregar personas asistidas.');
  if (acta.estado !== 'ABIERTA') throw new AppError(400, 'VALIDACION', 'Solo se pueden agregar personas asistidas a un acta abierta.');

  const { nombre, dni, edad, estado_salud, observaciones, derivado_a } = datos;

  return prisma.$transaction(async (tx) => {
    const creada = await tx.personas_asistidas.create({
      data: {
        intervencion_id: intervencionId,
        nombre_enc: cifrar(nombre), // cifrado
        dni_enc: cifrar(dni ?? null), // cifrado, opcional
        edad: edad ?? null,
        estado_salud_enc: cifrar(estado_salud ?? null), // cifrado, opcional
        observaciones_enc: cifrar(observaciones ?? null), // cifrado, opcional
        derivado_a: derivado_a ?? null,
      },
      select: SELECT_PERSONA,
    });

    // Auditoría SIN datos sensibles descifrados.
    await registrarAuditoria(
      {
        usuarioId: usuario.id,
        accion: 'PERSONA_ASISTIDA_AGREGADA',
        entidad: ENTIDAD,
        entidadId: creada.id,
        detalle: { intervencion_id: intervencionId, numero_acta: acta.numero_acta }, // sin nombre/dni/salud/observaciones
      },
      tx,
    );

    // Respuesta descifrada solo a rol autorizado (puedeCrear ya validó). No se loguea.
    return descifrarPersona(creada);
  });
}

// Personas asistidas descifradas para el DETALLE del acta. Solo roles autorizados; NUNCA listados.
export async function listarPersonasAsistidasDetalle(intervencionId, usuario) {
  const acta = await obtenerActa(intervencionId);
  if (!puedeVerPersonas(usuario, acta)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso para ver personas asistidas.');

  const personas = await prisma.personas_asistidas.findMany({
    where: { intervencion_id: intervencionId }, orderBy: { id: 'asc' }, select: SELECT_PERSONA,
  });
  return personas.map(descifrarPersona);
}
