import { recolectarEstadisticas, rangoPeriodo } from '../reports/estadisticas.js';
import { generarPlanillaGuardiaPDF } from '../reports/planillaGuardia.js';
import { recolectarInforme, generarInformePDF, generarInformeExcel } from '../reports/informe.js';
import { generarFichaSiniestroPDF } from '../reports/fichaSiniestro.js';
import { AppError } from '../utils/AppError.js';

// Reportes (RF24-RF27). `src/reports/`. PDFKit + SheetJS. roles DESPACHO/ADMIN (rutas). sin sensibles en listados. `no inventar`.

// GET /api/reportes/estadisticas?periodo=mes|anio&anio=&mes=
export async function estadisticas(req, res, next) {
  try {
    const periodo = req.query.periodo === 'anio' ? 'anio' : req.query.periodo === 'mes' ? 'mes' : null;
    let rango = {};
    if (periodo) {
      const anio = Number(req.query.anio ?? new Date().getUTCFullYear());
      const mes = Number(req.query.mes ?? (new Date().getUTCMonth() + 1));
      rango = rangoPeriodo(periodo, anio, mes);
    } else if (req.query.fecha_desde || req.query.fecha_hasta) {
      rango = { desde: req.query.fecha_desde ? new Date(req.query.fecha_desde) : undefined, hasta: req.query.fecha_hasta ? new Date(req.query.fecha_hasta) : undefined };
    }
    return res.status(200).json({ ok: true, datos: await recolectarEstadisticas(rango) });
  } catch (e) { return next(e); }
}

// GET /api/reportes/planilla-guardia?fecha=YYYY-MM-DD&hora_desde=&hora_hasta=
export async function planillaGuardia(req, res, next) {
  try {
    const horaDesde = req.query.hora_desde !== undefined ? Number(req.query.hora_desde) : undefined;
    const horaHasta = req.query.hora_hasta !== undefined ? Number(req.query.hora_hasta) : undefined;
    await generarPlanillaGuardiaPDF(res, { fecha: req.query.fecha, horaDesde, horaHasta });
  } catch (e) { return next(e); }
}

// GET /api/reportes/informe?periodo=mes|anio&anio=&mes=&formato=pdf|excel
export async function informe(req, res, next) {
  try {
    const periodo = req.query.periodo === 'anio' ? 'anio' : 'mes';
    const anio = Number(req.query.anio ?? new Date().getUTCFullYear());
    const mes = Number(req.query.mes ?? (new Date().getUTCMonth() + 1));
    const data = await recolectarInforme(periodo, anio, mes);
    if (req.query.formato === 'excel') return generarInformeExcel(res, data);
    return await generarInformePDF(res, data);
  } catch (e) { return next(e); }
}

// GET /api/intervenciones/:id/ficha
export async function ficha(req, res, next) {
  try {
    const id = req.params.id;
    if (!id) throw new AppError(400, 'VALIDACION', 'Identificador inválido.');
    await generarFichaSiniestroPDF(res, id, req.usuario);
  } catch (e) { return next(e); }
}
