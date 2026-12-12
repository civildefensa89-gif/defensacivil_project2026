import { listarTiposEvento, crearTipoEvento, actualizarTipoEvento } from '../services/tiposEvento.service.js';
import { crearTipoEventoSchema, actualizarTipoEventoSchema, idParamSchema } from '../validators/tiposEvento.validators.js';
import { AppError } from '../utils/AppError.js';

export async function listar(req, res, next) {
  try { return res.status(200).json({ ok: true, datos: await listarTiposEvento() }); } catch (e) { return next(e); }
}

export async function crear(req, res, next) {
  try {
    const parsed = crearTipoEventoSchema.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, 'VALIDACION', parsed.error.issues?.[0]?.message ?? 'Datos inválidos.');
    const creado = await crearTipoEvento(parsed.data.nombre, req.usuario.id);
    return res.status(201).json({ ok: true, datos: creado });
  } catch (e) { return next(e); }
}

// PATCH /api/tipos-evento/:id (RF09). solo ADMIN (ruta). `activo` baja lógica. `no inventar`.
export async function actualizar(req, res, next) {
  try {
    const idP = idParamSchema.safeParse(req.params);
    if (!idP.success) throw new AppError(400, 'VALIDACION', 'Identificador inválido.');
    const body = actualizarTipoEventoSchema.safeParse(req.body);
    if (!body.success) throw new AppError(400, 'VALIDACION', body.error.issues?.[0]?.message ?? 'Datos inválidos.');
    const actualizado = await actualizarTipoEvento(idP.data.id, body.data, req.usuario.id);
    return res.status(200).json({ ok: true, datos: actualizado });
  } catch (e) { return next(e); }
}
