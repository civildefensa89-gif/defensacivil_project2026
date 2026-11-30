import { z } from 'zod';

// Catálogo parametrizable de tipos de evento (RF09, docs/05-DATOS.md `tipos_evento`).
export const crearTipoEventoSchema = z
  .object({
    nombre: z.string().trim().min(1, 'Falta indicar el nombre.').max(100),
  })
  .strict();
