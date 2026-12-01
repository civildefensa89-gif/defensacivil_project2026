import { listarBloqueos, crearBloqueo, eliminarBloqueo } from '../services/bloqueos.service.js';
import { crearBloqueoSchema, idParamSchema } from '../validators/bloqueos.validators.js';
import { AppError } from '../utils/AppError.js';

function parse(schema, data, mensaje = 'Datos inválidos.') {
  const r = schema.safeParse(data);
  if (!r.success) throw new AppError(400, 'VALIDACION', r.error.issues?.[0]?.message ?? mensaje);
  return r.data;
}

export async function listar(req, res, next) { try { return res.status(200).json({ ok: true, datos: await listarBloqueos(req.usuario) }); } catch (e) { return next(e); } }
export async function crear(req, res, next) { try { return res.status(201).json({ ok: true, datos: await crearBloqueo(parse(crearBloqueoSchema, req.body), req.usuario) }); } catch (e) { return next(e); } }
export async function eliminar(req, res, next) { try { return res.status(200).json({ ok: true, datos: await eliminarBloqueo(parse(idParamSchema, req.params).id, req.usuario) }); } catch (e) { return next(e); } }
