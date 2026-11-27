import jwt from 'jsonwebtoken';

// JWT con vencimiento desde variable de entorno (docs/10-SEGURIDAD.md §4).
// JWT_SECRET nunca en código ni repo. Payload mínimo, sin datos sensibles.
const JWT_EXPIRA_EN_POR_DEFECTO = '8h'; // docs/10-SEGURIDAD.md §4 (8 horas)

function obtenerSecreto() {
  const secreto = process.env.JWT_SECRET;
  if (!secreto || !secreto.trim()) {
    throw new Error('Falta la variable de entorno JWT_SECRET.');
  }
  return secreto;
}

export function firmarToken(usuario) {
  const payload = { sub: usuario.id, usuario: usuario.usuario, rol: usuario.rol };
  return jwt.sign(payload, obtenerSecreto(), {
    expiresIn: process.env.JWT_EXPIRA_EN || JWT_EXPIRA_EN_POR_DEFECTO,
  });
}

export function verificarToken(token) {
  return jwt.verify(token, obtenerSecreto());
}
