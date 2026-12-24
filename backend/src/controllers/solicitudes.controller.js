import { listarSolicitudes, obtenerSolicitud, cambiarEstado, crearSolicitudManual, convertirEnActa, eliminarSolicitud, listarAlertasPendientes, descartarAlertas } from '../services/solicitudes.service.js';
import { cambiarEstadoSchema, convertirEnActaSchema, crearSolicitudManualSchema, descartarAlertasSchema, idParamSchema, listarSolicitudesQuerySchema } from '../validators/solicitudes.validators.js';
import { AppError } from '../utils/AppError.js';

function parse(schema, data, mensaje = 'Datos inválidos.') {
  const r = schema.safeParse(data);
  if (!r.success) throw new AppError(400, 'VALIDACION', r.error.issues?.[0]?.message ?? mensaje);
  return r.data;
}

export async function listar(req, res, next) {
  try { return res.status(200).json({ ok: true, datos: await listarSolicitudes(parse(listarSolicitudesQuerySchema, req.query), req.usuario) }); } catch (e) { return next(e); }
}
export async function verUno(req, res, next) {
  try { return res.status(200).json({ ok: true, datos: await obtenerSolicitud(parse(idParamSchema, req.params).id, req.usuario) }); } catch (e) { return next(e); }
}
export async function crearManual(req, res, next) {
  try { return res.status(201).json({ ok: true, datos: await crearSolicitudManual(parse(crearSolicitudManualSchema, req.body), req.usuario) }); } catch (e) { return next(e); }
}
export async function cambiarEstadoCtrl(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params);
    return res.status(200).json({ ok: true, datos: await cambiarEstado(id, parse(cambiarEstadoSchema, req.body), req.usuario) });
  } catch (e) { return next(e); }
}
export async function convertirEnActaCtrl(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params);
    return res.status(201).json({ ok: true, datos: await convertirEnActa(id, parse(convertirEnActaSchema, req.body), req.usuario) });
  } catch (e) { return next(e); }
}
export async function eliminarCtrl(req, res, next) {
  try {
    return res.status(200).json({ ok: true, datos: await eliminarSolicitud(parse(idParamSchema, req.params).id, req.usuario) });
  } catch (e) { return next(e); }
}
export async function listarAlertasPendientesCtrl(req, res, next) {
  try { return res.status(200).json({ ok: true, datos: await listarAlertasPendientes(req.usuario) }); } catch (e) { return next(e); }
}
export async function descartarAlertasCtrl(req, res, next) {
  try { return res.status(200).json({ ok: true, datos: await descartarAlertas(parse(descartarAlertasSchema, req.body).ids, req.usuario) }); } catch (e) { return next(e); }
}
