import { agregarPersonaAsistida } from '../services/personasAsistidas.service.js';
import { crearPersonaAsistidaSchema, idParamSchema } from '../validators/personasAsistidas.validators.js';
import { AppError } from '../utils/AppError.js';

function parse(schema, data, mensaje = 'Datos inválidos.') {
  const r = schema.safeParse(data);
  if (!r.success) throw new AppError(400, 'VALIDACION', r.error.issues?.[0]?.message ?? mensaje);
  return r.data;
}

// POST /api/intervenciones/:id/personas-asistidas (RF07). Nunca se loguean datos sensibles.
export async function crear(req, res, next) {
  try {
    const { id } = parse(idParamSchema, req.params);
    const datos = parse(crearPersonaAsistidaSchema, req.body);
    const persona = await agregarPersonaAsistida(id, datos, req.usuario);
    return res.status(201).json({ ok: true, datos: persona });
  } catch (e) { return next(e); }
}
