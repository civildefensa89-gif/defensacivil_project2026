import { prisma } from '../config/prisma.js';

// Utilidad de auditoría. Registra en la tabla `auditoria` (docs/05-DATOS.md §2,
// RF04, docs/10-SEGURIDAD.md). NUNCA guarda datos sensibles descifrados.
// `entidad_id` es NOT NULL UUID; `usuario_id` es opcional (vacío si sistema/ciudadano).

// Claves que se eliminan del `detalle` (defensa en profundidad).
const CLAVES_SENSIBLES = [
  /clave/i,
  /password/i,
  /hash/i,
  /token/i,
  /secret/i,
  /credencial/i,
  /_enc$/i,
  /\bdni\b/i,
  /telefono/i,
  /nombre/i,
  /apellido/i,
  /salud/i,
  /observaciones/i,
];

function esSensible(clave) {
  return CLAVES_SENSIBLES.some((re) => re.test(clave));
}

export function sanitizarDetalle(valor) {
  if (Array.isArray(valor)) {
    return valor.map((v) => sanitizarDetalle(v));
  }
  if (valor && typeof valor === 'object') {
    const salida = {};
    for (const [clave, v] of Object.entries(valor)) {
      if (esSensible(clave)) continue; // descartar datos sensibles
      salida[clave] = sanitizarDetalle(v);
    }
    return salida;
  }
  return valor ?? null;
}

// `accion` texto (ej. ACTA_CREADA, SOLICITUD_DESCARTADA, LOGIN_EXITOSO).
// `entidad` texto + `entidadId` UUID del registro. `detalle` JSON sin sensibles.
export async function registrarAuditoria(
  { usuarioId = null, accion, entidad, entidadId, detalle = null },
  cliente = prisma,
) {
  return cliente.auditoria.create({
    data: {
      usuario_id: usuarioId ?? null,
      accion,
      entidad,
      entidad_id: entidadId,
      detalle: sanitizarDetalle(detalle) ?? undefined,
    },
  });
}
