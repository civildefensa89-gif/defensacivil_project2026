import { z } from 'zod';

// Validación de entradas con Zod (docs/10-SEGURIDAD.md §5).
// Se rechazan campos desconocidos; se limita la longitud.
export const loginSchema = z
  .object({
    usuario: z.string().trim().min(1, 'Falta indicar el usuario.').max(100),
    clave: z.string().min(1, 'Falta indicar la contraseña.').max(200),
  })
  .strict();
