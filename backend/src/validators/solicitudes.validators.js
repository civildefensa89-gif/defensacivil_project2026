import { z } from 'zod';

// Solicitudes internas (RF14-RF18, docs/05-DATOS.md, docs/02-REQUERIMIENTOS.md).
const estadoSolicitud = z.enum(['RECIBIDA', 'EN_VERIFICACION', 'CONFIRMADA', 'DESCARTADA', 'ATENDIDA']);
const tipoEmergencia = z.enum(['ACCIDENTE_VIAL', 'INCENDIO', 'CLIMATICO', 'ARBOL_CAIDO', 'RESCATE_PERSONA', 'VECTORES', 'OTRO']);

// PATCH estado. `motivo_descarte` obligatorio al descartar. No se permiten saltos (validado en servicio).
export const cambiarEstadoSchema = z
  .object({ estado: estadoSolicitud, motivo_descarte: z.string().trim().max(1000).optional().nullable() })
  .strict();

// Convertir en acta: `tipo_evento_id` del catálogo `tipos_evento`. `no inventar` mapeo de tipo_emergencia.
export const convertirEnActaSchema = z.object({ tipo_evento_id: z.string().uuid('tipo_evento_id inválido.') }).strict();

// Carga manual por LLAMADA o RADIO (RF17). `canal_origen` interno; no APP/WEB.
export const crearSolicitudManualSchema = z
  .object({
    tipo_emergencia: tipoEmergencia,
    descripcion: z.string().trim().min(1).max(2000),
    localidad: z.string().trim().max(200).optional().nullable(),
    direccion: z.string().trim().max(300).optional().nullable(),
    latitud: z.number().min(-90).max(90).optional().nullable(),
    longitud: z.number().min(-180).max(180).optional().nullable(),
    nombre: z.string().trim().min(1).max(200),
    telefono: z.string().trim().min(1).max(50),
    hay_personas_en_riesgo: z.boolean().default(false),
    canal_origen: z.enum(['LLAMADA', 'RADIO']),
  })
  .strict();

// Filtros + paginación. orden urgencia + fecha.
export const listarSolicitudesQuerySchema = z
  .object({
    estado: estadoSolicitud.optional(),
    tipo: tipoEmergencia.optional(),
    fecha_desde: z.coerce.date().optional(),
    fecha_hasta: z.coerce.date().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strip();

export const idParamSchema = z.object({ id: z.string().uuid('Identificador inválido.') });
export const descartarAlertasSchema = z.object({ ids: z.array(z.string().uuid('Identificador inválido.')).min(1).max(100) }).strict();
