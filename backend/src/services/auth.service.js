import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { firmarToken } from '../utils/jwt.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Bloqueo temporal tras 5 intentos fallidos de login (docs/10-SEGURIDAD.md §4).
// `05-DATOS.md` no define tabla de intentos; se guarda en memoria por `usuario`.
export const MAX_INTENTOS_LOGIN = 5;
export const BLOQUEO_LOGIN_MS = 15 * 60 * 1000; // 15 minutos (ajustable)

const intentosFallidos = new Map(); // usuario -> { intentos, bloqueadoHasta }

const SELECT_USUARIO_SEGURO = {
  id: true,
  nombre: true,
  apellido: true,
  usuario: true,
  rol: true,
  activo: true,
  // clave_hash NUNCA se selecciona ni se devuelve
};

function claveIntentos(usuario) {
  return usuario.trim().toLowerCase();
}

function estaBloqueado(usuario) {
  const e = intentosFallidos.get(claveIntentos(usuario));
  return !!e && e.bloqueadoHasta > Date.now();
}

function registrarIntentoFallido(usuario) {
  const k = claveIntentos(usuario);
  const e = intentosFallidos.get(k) ?? { intentos: 0, bloqueadoHasta: 0 };
  e.intentos += 1;
  if (e.intentos >= MAX_INTENTOS_LOGIN) {
    e.bloqueadoHasta = Date.now() + BLOQUEO_LOGIN_MS;
    e.intentos = 0;
  }
  intentosFallidos.set(k, e);
}

function limpiarIntentos(usuario) {
  intentosFallidos.delete(claveIntentos(usuario));
}

function usuarioPublico(u) {
  return { id: u.id, nombre: u.nombre, apellido: u.apellido, usuario: u.usuario, rol: u.rol };
}

// No revela si el usuario existe ni si falló usuario o contraseña.
const MENSAJE_CREDENCIALES = 'Usuario o contraseña incorrectos.';

export async function iniciarSesion(usuario, clave) {
  if (estaBloqueado(usuario)) {
    throw new AppError(429, 'DEMASIADAS_SOLICITUDES', 'Demasiados intentos. Probá de nuevo en unos minutos.');
  }

  const registro = await prisma.usuarios.findUnique({
    where: { usuario },
    select: { ...SELECT_USUARIO_SEGURO, clave_hash: true },
  });

  // `clave_hash` se usa solo internamente para comparar; nunca se devuelve ni se audita.
  const claveCoincide = registro ? await bcrypt.compare(clave, registro.clave_hash) : false;

  if (!registro || !registro.activo || !claveCoincide) {
    registrarIntentoFallido(usuario);
    // Solo se audita intento fallido si hay entidad UUID conocida; sin datos sensibles.
    if (registro) {
      await registrarAuditoriaSegura({
        usuarioId: registro.id,
        accion: 'LOGIN_FALLIDO',
        entidad: 'usuarios',
        entidadId: registro.id,
      });
    }
    throw new AppError(401, 'NO_AUTENTICADO', MENSAJE_CREDENCIALES);
  }

  limpiarIntentos(usuario);

  await prisma.usuarios.update({ where: { id: registro.id }, data: { ultimo_acceso: new Date() } });
  await registrarAuditoriaSegura({
    usuarioId: registro.id,
    accion: 'LOGIN_EXITOSO',
    entidad: 'usuarios',
    entidadId: registro.id,
  });

  const usuarioPub = usuarioPublico(registro);
  const token = firmarToken(usuarioPub);
  return { token, usuario: usuarioPub };
}

// La auditoría no debe romper la autenticación; nunca se propaga detalle técnico.
async function registrarAuditoriaSegura(datos) {
  try {
    await registrarAuditoria(datos);
  } catch (error) {
    console.error('No se pudo registrar auditoría de login.', error instanceof Error ? error.message : error);
  }
}

// Carga usuario fresco desde DB (rol actualizado, `activo`), sin `clave_hash`.
export async function obtenerUsuarioSeguroPorId(id) {
  return prisma.usuarios.findUnique({ where: { id }, select: SELECT_USUARIO_SEGURO });
}
