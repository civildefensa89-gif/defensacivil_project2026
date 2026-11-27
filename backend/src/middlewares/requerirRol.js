import { AppError } from '../utils/AppError.js';

// Middleware RBAC reutilizable. Usar DESPUÉS de `autenticar`.
// Ejemplo: requerirRol('ADMIN', 'DESPACHO')  (docs/02-REQUERIMIENTOS.md §3)
// Los permisos se validan siempre en el servidor, nunca solo en la interfaz.
export function requerirRol(...roles) {
  return function requerirRolMiddleware(req, res, next) {
    if (!req.usuario) {
      return next(new AppError(401, 'NO_AUTENTICADO', 'Falta la sesión o el token.'));
    }
    if (!roles.includes(req.usuario.rol)) {
      return next(new AppError(403, 'SIN_PERMISO', 'No tenés permiso para esta acción.'));
    }
    return next();
  };
}
