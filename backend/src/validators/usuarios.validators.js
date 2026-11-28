import { z } from 'zod';

// Validación de entradas con Zod (docs/10-SEGURIDAD.md §5). Se rechazan campos desconocidos.
// Contraseña mínima de 10 caracteres (docs/10-SEGURIDAD.md §4 + PROMPTS-IA Prompt 4).
export const CLAVE_MINIMA = 10;

const rolSchema = z.enum(['ADMIN', 'DESPACHO', 'OPERADOR']); // docs/05-DATOS.md enum `rol`

const nombreSchema = z.string().trim().min(1, 'Falta indicar el nombre.').max(100);
const apellidoSchema = z.string().trim().min(1, 'Falta indicar el apellido.').max(100);
const dniSchema = z.string().trim().min(1, 'Falta indicar el DNI.').max(50);
const usuarioSchema = z.string().trim().min(1, 'Falta indicar el usuario.').max(100);
const claveSchema = z.string().min(CLAVE_MINIMA, `La contraseña debe tener al menos ${CLAVE_MINIMA} caracteres.`).max(200);

export const crearUsuarioSchema = z
  .object({
    nombre: nombreSchema,
    apellido: apellidoSchema,
    dni: dniSchema,
    usuario: usuarioSchema,
    clave: claveSchema,
    rol: rolSchema,
  })
  .strict();

export const actualizarUsuarioSchema = z
  .object({
    nombre: nombreSchema.optional(),
    apellido: apellidoSchema.optional(),
    dni: dniSchema.optional(),
    usuario: usuarioSchema.optional(),
    rol: rolSchema.optional(), // cambiar rol
    activo: z.boolean().optional(), // activar / desactivar (baja lógica)
    clave: claveSchema.optional(), // cambio de contraseña; se re-hashea, no se guarda ni se devuelve
  })
  .strict();

// id de ruta UUID
export const idParamSchema = z.object({ id: z.string().uuid('Identificador inválido.') });
