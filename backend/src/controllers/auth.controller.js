import { iniciarSesion } from '../services/auth.service.js';
import { loginSchema } from '../validators/auth.validators.js';
import { AppError } from '../utils/AppError.js';

// POST /api/auth/login — valida con Zod; no devuelve `clave_hash`; no expone errores técnicos.
export async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const mensaje = parsed.error.issues?.[0]?.message ?? 'Datos inválidos.';
      throw new AppError(400, 'VALIDACION', mensaje);
    }

    const { usuario, clave } = parsed.data;
    const resultado = await iniciarSesion(usuario, clave);
    return res.status(200).json({ ok: true, datos: resultado });
  } catch (error) {
    return next(error);
  }
}

// GET /api/auth/me — datos de la sesión. Requiere `autenticar`.
export function me(req, res) {
  return res.status(200).json({ ok: true, datos: req.usuario });
}
