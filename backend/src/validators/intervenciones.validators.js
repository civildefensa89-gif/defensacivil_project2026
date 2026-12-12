import { z } from 'zod';

// Actas / intervenciones (RF05-RF10, docs/05-DATOS.md `intervenciones`, `intervencion_personal`).
// `canal_registro`: texto WEB | MOVIL (docs/05-DATOS.md). No se inventan campos.

const latitud = z.number().min(-90).max(90).nullable().optional();
const longitud = z.number().min(-180).max(180).nullable().optional();

const personalSchema = z.object({
  usuario_id: z.string().uuid('usuario_id inválido.'),
  funcion: z.string().trim().max(100).optional(),
});

export const personalArraySchema = z.array(personalSchema).max(200);

const datosActa = {
  fecha_hora: z.coerce.date(), // UTC
  tipo_evento_id: z.string().uuid('tipo_evento_id inválido.'),
  descripcion: z.string().trim().min(1, 'Falta indicar la descripción.').max(5000),
  localidad: z.string().trim().min(1, 'Falta indicar la localidad.').max(200),
  direccion_referencia: z.string().trim().max(300).optional().nullable(),
  latitud,
  longitud,
  canal_registro: z.enum(['WEB', 'MOVIL']).default('WEB'), // desde dónde se cargó
  personal: personalArraySchema.optional(), // intervencion_personal
};

export const crearIntervencionSchema = z.object(datosActa).strict();

// PATCH: parcial; NO edita numero_acta, estado, motivo_anulacion, registrado_por, solicitud_id.
export const actualizarIntervencionSchema = z
  .object({
    fecha_hora: z.coerce.date().optional(),
    tipo_evento_id: z.string().uuid().optional(),
    descripcion: z.string().trim().min(1).max(5000).optional(),
    localidad: z.string().trim().min(1).max(200).optional(),
    direccion_referencia: z.string().trim().max(300).optional().nullable(),
    latitud,
    longitud,
    canal_registro: z.enum(['WEB', 'MOVIL']).optional(),
    personal: personalArraySchema.optional(),
  })
  .strict();

// Anular un acta exige motivo (docs/02-REQUERIMIENTOS RF08, docs/10-SEGURIDAD); nunca borrado físico.
export const anularIntervencionSchema = z
  .object({
    motivo_anulacion: z
      .string({ required_error: 'Falta indicar el motivo de anulación.', invalid_type_error: 'Falta indicar el motivo de anulación.' })
      .trim()
      .min(1, 'Falta indicar el motivo de anulación.')
      .max(1000),
  })
  .strict();

export const idParamSchema = z.object({ id: z.string().uuid('Identificador inválido.') });

// Listado paginado + ordenado por fecha (RF10) + BUSCADOR histórico con filtros (RF23, `PROMPTS-IA` Prompt 14).
// Filtros: rango de fechas, tipo de evento, localidad, estado, operador. `no inventar`. OPERADOR solo sus propias.
export const listarIntervencionesQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    // buscador (RF23)
    fecha_desde: z.coerce.date().optional(),
    fecha_hasta: z.coerce.date().optional(),
    tipo_evento_id: z.string().uuid().optional(),
    localidad: z.string().trim().max(200).optional(),
    estado: z.enum(['ABIERTA', 'CERRADA', 'ANULADA']).optional(),
    operador: z.string().uuid().optional(), // registrado_por; OPERADOR ignora (solo propias)
    orden: z.enum(['asc', 'desc']).default('desc'), // orden por fecha
  })
  .strip();
