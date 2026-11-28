import { listarUsuarios, crearUsuario, actualizarUsuario } from '../services/usuarios.service.js';
import { crearUsuarioSchema, actualizarUsuarioSchema, idParamSchema } from '../validators/usuarios.validators.js';
import { AppError } from '../utils/AppError.js';

// Controladores sin lógica de negocio. Permisos (ADMIN) aplicados en rutas; nunca `clave_hash`.

export async function listar(req, res, next) {
  try {
    const datos = await listarUsuarios();
    return res.status(200).json({ ok: true, datos });
  } catch (error) {
    return next(error);
  }
}

export async function crear(req, res, next) {
  try {
    const datos = parse(crearUsuarioSchema, req.body, 'Datos inválidos.');
    const creado = await crearUsuario(datos, req.usuario.id);
    return res.status(201).json({ ok: true, datos: creado });
  } catch (error) {
    return next(error);
  }
}

export async function actualizar(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params, 'Identificador inválido.');
    const datos = parse(actualizarUsuarioSchema, req.body, 'Datos inválidos.');
    const actualizado = await actualizarUsuario(id, datos, req.usuario.id);
    return res.status(200).json({ ok: true, datos: actualizado });
  } catch (error) {
    return next(error);
  }
}

function parse(schema, data, mensaje) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const detalle = result.error.issues?.[0]?.message ?? mensaje;
    throw new AppError(400, 'VALIDACION', detalle);
  }
  return result.data;
}
