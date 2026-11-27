// Error de aplicación con estado HTTP, código y mensaje seguro para el cliente.
// El middleware `manejarErrores` lo serializa sin exponer detalles técnicos.
export class AppError extends Error {
  constructor(status, codigo, mensaje) {
    super(mensaje);
    this.name = 'AppError';
    this.status = status;
    this.codigo = codigo;
    this.mensaje = mensaje;
  }
}
