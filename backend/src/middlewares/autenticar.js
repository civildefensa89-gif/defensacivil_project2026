import { AppError } from '../utils/AppError.js';
import { verificarToken } from '../utils/jwt.js';
import { obtenerUsuarioSeguroPorId } from '../services/auth.service.js';

// Middleware de autenticación JWT. Requiere `Authorization: Bearer <token>`.
// Recarga el usuario en la base (rol actualizado + `activo`); nunca expone `clave_hash`.
// Permisos se validan siempre en el servidor (docs/04-ARQUITECTURA.md, docs/10-SEGURIDAD.md §4).
export async function autenticar(req, res, next) {
  try {
    const cabecera = req.headers.authorization ?? '';
    const [esquema, token] = cabecera.split(' ');

    if (esquema !== 'Bearer' || !token) {
      throw new AppError(401, 'NO_AUTENTICADO', 'Falta la sesión o el token.');
    }

    let payload;
    try {
      payload = verificarToken(token);
    } catch {
      throw new AppError(401, 'NO_AUTENTICADO', 'Token inválido o expirado.');
    }

    const usuario = await obtenerUsuarioSeguroPorId(payload.sub);
    if (!usuario || !usuario.activo) {
      throw new AppError(401, 'NO_AUTENTICADO', 'Sesión no válida.');
    }

    req.usuario = {
      id: usuario.id,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      usuario: usuario.usuario,
      rol: usuario.rol,
    };

    next();
  } catch (error) {
    next(error);
  }
}
