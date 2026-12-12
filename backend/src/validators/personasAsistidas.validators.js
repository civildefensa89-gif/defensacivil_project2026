import { z } from 'zod';

// Personas asistidas (RF07, docs/05-DATOS.md `personas_asistidas`, docs/10-SEGURIDAD.md).
// Campos cifrados en aplicación: `nombre`, `dni`, `estado_salud`, `observaciones`.
// `edad` entero y `derivado_a` texto no se cifran. No se inventan campos.
export const crearPersonaAsistidaSchema = z
  .object({
    nombre: z.string().trim().min(1, 'Falta indicar el nombre.').max(200),
    dni: z.string().trim().max(50).optional().nullable(),
    edad: z.number().int().min(0).max(130).optional().nullable(),
    estado_salud: z.string().trim().max(1000).optional().nullable(),
    observaciones: z.string().trim().max(2000).optional().nullable(),
    derivado_a: z.string().trim().max(200).optional().nullable(),
  })
  .strict();

export const idParamSchema = z.object({ id: z.string().uuid('Identificador inválido.') });
