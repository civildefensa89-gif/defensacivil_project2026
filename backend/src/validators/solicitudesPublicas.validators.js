import { z } from 'zod';

// Alerta ciudadana pública (RF11/RF13, docs/05-DATOS.md `solicitudes_ciudadanas`, docs/10-SEGURIDAD.md §5-6).
// `nombre`/`telefono` se guardan CIFRADOS; `tipo_emergencia`,`descripcion`... `canal_origen`.
// `canal_origen` público: APP | WEB (no LLAMADA/RADIO = carga manual interna, no pública). No se inventan campos.
const tipoEmergencia = z.enum(['ACCIDENTE_VIAL', 'INCENDIO', 'CLIMATICO', 'ARBOL_CAIDO', 'RESCATE_PERSONA', 'VECTORES', 'OTRO']);

export const crearSolicitudPublicaSchema = z
  .object({
    tipo_emergencia: tipoEmergencia,
    descripcion: z.string().trim().min(1, 'Falta indicar la emergencia.').max(2000),
    localidad: z.string().trim().max(200).optional().nullable(),
    direccion: z.string().trim().max(300).optional().nullable(),
    latitud: z.number().min(-90).max(90).optional().nullable(),
    longitud: z.number().min(-180).max(180).optional().nullable(),
    nombre: z.string().trim().min(1, 'Falta indicar tu nombre.').max(200),
    telefono: z.string().trim().min(1, 'Falta indicar tu teléfono.').max(50),
    hay_personas_en_riesgo: z.boolean().default(false),
    canal_origen: z.enum(['APP', 'WEB']), // público; no LLAMADA/RADIO
    dispositivo: z.string().trim().max(200).optional().nullable(), // id dispositivo -> dispositivo_hash; no se guarda en claro
    turnstileToken: z.string().trim().max(2048).optional(), // CAPTCHA; obligatorio en canal WEB (handler)
    // consentimiento Ley 25.326 (`10-SEGURIDAD` §9): `no inventar`; verificación por Despacho. Aquí no se persiste.
  })
  .strict();
