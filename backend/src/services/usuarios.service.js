import bcrypt from 'bcrypt';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Gestión de usuarios (RF02), solo ADMIN. docs/05-DATOS.md `usuarios`, docs/10-SEGURIDAD.md.
// `clave_hash` NUNCA se selecciona ni se devuelve. Baja lógica (`activo`); nunca borrado físico.
// `usuario` y `dni` únicos. `nunca reutilizar un usuario dado de baja`.
const COSTO_BCRYPT = 12;
const ENTIDAD = 'usuarios';

const SELECT_USUARIO_SEGURO = {
  id: true,
  nombre: true,
  apellido: true,
  dni: true, // sensible; acceso solo ADMIN (docs/10-SEGURIDAD.md §1)
  usuario: true,
  rol: true,
  activo: true,
  creado_en: true,
  ultimo_acceso: true,
  // clave_hash NUNCA
};

async function registrarAuditoriaSegura(datos) {
  try {
    await registrarAuditoria(datos);
  } catch (error) {
    console.error('No se pudo registrar auditoría de usuario.', error instanceof Error ? error.message : error);
  }
}

function mapearErrorPrisma(error) {
  if (error?.code === 'P2002') {
    return new AppError(400, 'VALIDACION', 'Ya existe un usuario con ese usuario o DNI.');
  }
  if (error?.code === 'P2025') {
    return new AppError(404, 'NO_ENCONTRADO', 'Usuario no encontrado.');
  }
  return error;
}

// `usuario`/`dni` únicos; `excluirId` permite re-guardar los mismos datos en PATCH.
async function verificarUnicos({ usuario, dni }, excluirId = null) {
  const condiciones = [];
  if (usuario !== undefined) condiciones.push({ usuario });
  if (dni !== undefined) condiciones.push({ dni });
  if (condiciones.length === 0) return;

  const existente = await prisma.usuarios.findFirst({
    where: {
      OR: condiciones,
      ...(excluirId ? { id: { not: excluirId } } : {}),
    },
    select: { id: true },
  });
  if (existente) {
    throw new AppError(400, 'VALIDACION', 'Ya existe un usuario con ese usuario o DNI.');
  }
}

export async function listarUsuarios() {
  return prisma.usuarios.findMany({ orderBy: { creado_en: 'asc' }, select: SELECT_USUARIO_SEGURO });
}

export async function obtenerUsuario(id) {
  const usuario = await prisma.usuarios.findUnique({ where: { id }, select: SELECT_USUARIO_SEGURO });
  if (!usuario) throw new AppError(404, 'NO_ENCONTRADO', 'Usuario no encontrado.');
  return usuario;
}

export async function crearUsuario(datos, adminId) {
  const { nombre, apellido, dni, usuario, clave, rol } = datos;

  await verificarUnicos({ usuario, dni });
  const claveHash = await bcrypt.hash(clave, COSTO_BCRYPT); // clave nunca se guarda ni se devuelve

  try {
    const creado = await prisma.usuarios.create({
      data: { nombre, apellido, dni, usuario, clave_hash: claveHash, rol, activo: true },
      select: SELECT_USUARIO_SEGURO,
    });

    await registrarAuditoriaSegura({
      usuarioId: adminId,
      accion: 'USUARIO_CREADO',
      entidad: ENTIDAD,
      entidadId: creado.id,
      detalle: { rol, usuario, activo: true }, // sin clave; `sanitizarDetalle` refuerza
    });

    return creado;
  } catch (error) {
    throw mapearErrorPrisma(error);
  }
}

export async function actualizarUsuario(id, datos, adminId) {
  // Cargar estado actual para auditar cambios (sin `clave_hash`).
  const actual = await prisma.usuarios.findUnique({
    where: { id },
    select: { id: true, usuario: true, dni: true, rol: true, activo: true },
  });
  if (!actual) throw new AppError(404, 'NO_ENCONTRADO', 'Usuario no encontrado.');

  const { clave, ...resto } = datos;
  const data = { ...resto };

  // `usuario`/`dni` únicos (excluyendo este registro).
  await verificarUnicos({ usuario: data.usuario, dni: data.dni }, id);

  const cambiaClave = typeof clave === 'string' && clave.length > 0;
  if (cambiaClave) {
    data.clave_hash = await bcrypt.hash(clave, COSTO_BCRYPT); // clave nunca se guarda ni se devuelve
  }

  try {
    const actualizado = await prisma.usuarios.update({ where: { id }, data, select: SELECT_USUARIO_SEGURO });

    // Auditoría de cada acción, sin datos sensibles.
    await registrarAuditoriaSegura({
      usuarioId: adminId,
      accion: 'USUARIO_EDITADO',
      entidad: ENTIDAD,
      entidadId: id,
      detalle: { campos: Object.keys(data).filter((k) => k !== 'clave_hash') }, // sin valores sensibles
    });

    if (data.rol !== undefined && data.rol !== actual.rol) {
      await registrarAuditoriaSegura({
        usuarioId: adminId,
        accion: 'USUARIO_ROL_CAMBIADO',
        entidad: ENTIDAD,
        entidadId: id,
        detalle: { de: actual.rol, a: data.rol },
      });
    }

    if (data.activo !== undefined && data.activo !== actual.activo) {
      await registrarAuditoriaSegura({
        usuarioId: adminId,
        accion: data.activo ? 'USUARIO_ACTIVADO' : 'USUARIO_DESACTIVADO',
        entidad: ENTIDAD,
        entidadId: id,
        detalle: { activo: data.activo },
      });
    }

    if (cambiaClave) {
      await registrarAuditoriaSegura({
        usuarioId: adminId,
        accion: 'USUARIO_CLAVE_CAMBIADA',
        entidad: ENTIDAD,
        entidadId: id,
        detalle: {}, // sin datos de la clave
      });
    }

    return actualizado;
  } catch (error) {
    throw mapearErrorPrisma(error);
  }
}
