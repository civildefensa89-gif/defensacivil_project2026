import {
  crearIntervencion, listarIntervenciones, obtenerIntervencion, actualizarIntervencion, cerrarIntervencion, anularIntervencion,
} from '../services/intervenciones.service.js';
import {
  crearIntervencionSchema, actualizarIntervencionSchema, anularIntervencionSchema, idParamSchema, listarIntervencionesQuerySchema,
} from '../validators/intervenciones.validators.js';
import { AppError } from '../utils/AppError.js';

function parse(schema, data, mensaje = 'Datos inválidos.') {
  const r = schema.safeParse(data);
  if (!r.success) throw new AppError(400, 'VALIDACION', r.error.issues?.[0]?.message ?? mensaje);
  return r.data;
}

export async function listar(req, res, next) {
  try {
    const query = parse(listarIntervencionesQuerySchema, req.query);
    return res.status(200).json({ ok: true, datos: await listarIntervenciones(query, req.usuario) });
  } catch (e) { return next(e); }
}

export async function verUno(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params);
    return res.status(200).json({ ok: true, datos: await obtenerIntervencion(id, req.usuario) });
  } catch (e) { return next(e); }
}

export async function crear(req, res, next) {
  try {
    const datos = parse(crearIntervencionSchema, req.body);
    const acta = await crearIntervencion(datos, req.usuario);
    return res.status(201).json({ ok: true, datos: acta });
  } catch (e) { return next(e); }
}

export async function actualizar(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params);
    const datos = parse(actualizarIntervencionSchema, req.body);
    return res.status(200).json({ ok: true, datos: await actualizarIntervencion(id, datos, req.usuario) });
  } catch (e) { return next(e); }
}

export async function cerrar(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params);
    return res.status(200).json({ ok: true, datos: await cerrarIntervencion(id, req.usuario) });
  } catch (e) { return next(e); }
}

export async function anular(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params);
    const { motivo_anulacion } = parse(anularIntervencionSchema, req.body); // motivo obligatorio
    return res.status(200).json({ ok: true, datos: await anularIntervencion(id, motivo_anulacion, req.usuario) });
  } catch (e) { return next(e); }
}
