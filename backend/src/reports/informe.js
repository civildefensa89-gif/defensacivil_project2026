import PDFDocument from 'pdfkit';
import * as XLSX from 'xlsx';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recolectarEstadisticas, rangoPeriodo } from './estadisticas.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PRINCIPAL = path.join(__dirname, 'logo-principal.png');
const LOGO_MONOCROMO = path.join(__dirname, 'logo-monocromo.png');

// Informe estadístico mensual/anual (RF25) en PDF y Excel. eventos por tipo/localidad + % alertas falsas. logo `marca`. sin sensibles.
export async function recolectarInforme(periodo, anio, mes) {
  const { desde, hasta } = rangoPeriodo(periodo, anio, mes);
  const stats = await recolectarEstadisticas({ desde, hasta });
  return { periodo, anio, mes: periodo === 'anio' ? null : mes, desde, hasta, ...stats };
}

export async function generarInformePDF(res, informe) {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="informe-${informe.periodo}-${informe.anio}${informe.mes ? '-' + informe.mes : ''}.pdf"`);
  doc.pipe(res);

  try { doc.image(LOGO_PRINCIPAL, { fit: [60, 60] }); } catch { /* */ }
  doc.fontSize(16).text('SIG-DC · Informe estadístico', { align: 'center' });
  doc.fontSize(10).text(`Período ${informe.periodo} ${informe.anio}${informe.mes ? ' / ' + informe.mes : ''}`, { align: 'center' });
  doc.moveDown();
  doc.fontSize(11);
  doc.text(`Total intervenciones: ${informe.total}`);
  doc.text(`Anuladas: ${informe.anuladas}`);
  doc.text(`Porcentaje de alertas falsas: ${informe.porcentaje_alertas_falsas}%`);
  doc.moveDown(0.5);

  doc.font('Helvetica-Bold').text('Eventos por tipo'); doc.font('Helvetica').fontSize(10);
  for (const x of informe.eventos_por_tipo) doc.text(`- ${x.tipo}: ${x.total}`);
  doc.moveDown(0.5).font('Helvetica-Bold').fontSize(11).text('Eventos por localidad'); doc.font('Helvetica').fontSize(10);
  for (const x of informe.eventos_por_localidad) doc.text(`- ${x.localidad}: ${x.total}`);

  doc.end();
}

export function generarInformeExcel(res, informe) {
  const wb = XLSX.utils.book_new();
  const resumen = [
    ['Período', `${informe.periodo} ${informe.anio}${informe.mes ? ' / ' + informe.mes : ''}`],
    ['Total intervenciones', informe.total],
    ['Anuladas', informe.anuladas],
    ['Porcentaje de alertas falsas', informe.porcentaje_alertas_falsas],
    ['Solicitudes total', informe.solicitudes_total],
    ['Solicitudes descartadas', informe.solicitudes_descartadas],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(resumen), 'Resumen');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(informe.eventos_por_tipo), 'Por tipo');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(informe.eventos_por_localidad), 'Por localidad');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(informe.eventos_por_estado), 'Por estado');

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename="informe-${informe.periodo}-${informe.anio}.xlsx"`);
  res.send(buffer);
}

export { LOGO_MONOCROMO };
