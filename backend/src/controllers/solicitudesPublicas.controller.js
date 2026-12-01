import { crearSolicitudPublica, consultarEstadoPublico } from '../services/solicitudesPublicas.service.js';
import { crearSolicitudPublicaSchema } from '../validators/solicitudesPublicas.validators.js';
import { verificarTurnstile } from '../utils/turnstile.js';
import { AppError } from '../utils/AppError.js';

// Público (sin auth). Nunca devuelve datos personales. No se loguean datos sensibles.
function parse(schema, data, mensaje = 'Datos inválidos.') {
  const r = schema.safeParse(data);
  if (!r.success) throw new AppError(400, 'VALIDACION', r.error.issues?.[0]?.message ?? mensaje);
  return r.data;
}

// POST /api/publico/solicitudes
export async function crear(req, res, next) {
  try {
    const datos = parse(crearSolicitudPublicaSchema, req.body);

    // Cloudflare Turnstile SOLO en canal WEB (formulario web público). `10-SEGURIDAD`; `TURNSTILE_SECRET` env.
    if (datos.canal_origen === 'WEB') {
      const ip = req.ip ?? req.headers['x-forwarded-for'];
      const verif = await verificarTurnstile(datos.turnstileToken, typeof ip === 'string' ? ip : undefined);
      if (!verif.ok) throw new AppError(403, 'CAPTCHA', 'No pudimos verificar que no seás un robot. Reintentá.');
    }

    const resultado = await crearSolicitudPublica(datos);
    return res.status(201).json({ ok: true, datos: resultado });
  } catch (e) { return next(e); }
}

// GET /api/publico/solicitudes/:codigo -> SOLO estado y fecha.
export async function consultar(req, res, next) {
  try {
    const { codigo } = req.params;
    return res.status(200).json({ ok: true, datos: await consultarEstadoPublico(codigo) });
  } catch (e) { return next(e); }
}
