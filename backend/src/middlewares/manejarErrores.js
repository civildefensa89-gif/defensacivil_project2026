// Middleware de manejo de errores. Formato único según 07-CONVENCIONES.md:
// { ok: false, error: { codigo, mensaje } }
// Nunca se exponen detalles técnicos ni trazas al cliente (10-SEGURIDAD.md).
export function manejarErrores(err, req, res, _next) {
  const status = Number(err?.status ?? err?.statusCode ?? 500) || 500;
  const codigo = err?.codigo ?? codigoPorStatus(status);
  const mensaje =
    status >= 500 ? 'Error interno del servidor.' : err?.mensaje ?? err?.message ?? 'Ocurrió un error.';

  // Registro del lado del servidor. Sin datos personales ni cuerpos de petición.
  console.error(`[error] ${req.method} ${req.originalUrl}`, err instanceof Error ? err.stack : err);

  res.status(status).json({ ok: false, error: { codigo, mensaje } });
}

function codigoPorStatus(status) {
  switch (status) {
    case 400:
      return 'VALIDACION';
    case 401:
      return 'NO_AUTENTICADO';
    case 403:
      return 'SIN_PERMISO';
    case 404:
      return 'NO_ENCONTRADO';
    case 429:
      return 'DEMASIADAS_SOLICITUDES';
    default:
      return 'ERROR_INTERNO';
  }
}
