import { z } from 'zod';

// Bloqueos (RF18, docs/05-DATOS.md `bloqueos`, `tipo_bloqueo`, docs/10-SEGURIDAD.md §6). Solo ADMIN.
export const crearBloqueoSchema = z
  .object({
    tipo: z.enum(['DISPOSITIVO', 'TELEFONO']),
    // `valor` en claro SOLO en la petición; se guarda `valor_hash` con clave; nunca se persiste ni se devuelve en claro.
    valor: z.string().trim().min(1, 'Falta indicar el valor a bloquear.').max(200),
    motivo: z.string().trim().min(1, 'Falta indicar el motivo.').max(500),
    vigente_hasta: z.coerce.date().optional().nullable(), // vacío = permanente
  })
  .strict();

export const idParamSchema = z.object({ id: z.string().uuid('Identificador inválido.') });
