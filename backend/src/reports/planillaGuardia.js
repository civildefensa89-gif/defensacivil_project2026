import PDFDocument from 'pdfkit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';

// Planilla diario de guardia en PDF (RF24). por fecha + franja horaria. PDFKit. logo MONOCROMO `marca`. Sin sensibles.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_MONOCROMO = path.join(__dirname, 'logo-monocromo.png');
const LOGO_PRINCIPAL = path.join(__dirname, 'logo-principal.png');

export async function generarPlanillaGuardiaPDF(res, { fecha, horaDesde, horaHasta }) {
  // franja horaria; `no inventar`. `fecha` YYYY-MM-DD.
  const dia = fecha ? new Date(fecha) : new Date();
  const inicio = new Date(Date.UTC(dia.getUTCFullYear(), dia.getUTCMonth(), dia.getUTCDate(), horaDesde ?? 0, 0, 0));
  const fin = new Date(Date.UTC(dia.getUTCFullYear(), dia.getUTCMonth(), dia.getUTCDate(), horaHasta ?? 24, 0, 0, -1));

  const actas = await prisma.intervenciones.findMany({
    where: { fecha_hora: { gte: inicio, lte: fin } },
    orderBy: { fecha_hora: 'asc' },
    select: {
      numero_acta: true, fecha_hora: true, localidad: true, descripcion: true, estado: true,
      tipo_evento: { select: { nombre: true } },
      // sin personas asistidas; sin sensibles
    },
  });

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="planilla-guardia-${(fecha ?? inicio.toISOString().slice(0, 10))}.pdf"`);
  doc.pipe(res);

  // logo monocromo (`06`/`IDENTIDAD-MARCA`, planilla B&N)
  try { doc.image(LOGO_MONOCROMO, { fit: [60, 60] }); } catch { /* logo no disponible */ }

  doc.fontSize(16).text('SIG-DC · Defensa Civil Tinogasta', { align: 'center' });
  doc.fontSize(12).text('Planilla diario de guardia', { align: 'center' });
  doc.moveDown(0.5);
  doc.fontSize(10).text(`Fecha: ${dia.toISOString().slice(0, 10)} · Franja: ${horaDesde ?? 0}:00 - ${horaHasta ?? 24}:00`, { align: 'center' });
  doc.moveDown();

  // encabezado tabla
  doc.fontSize(9).font('Helvetica-Bold');
  doc.text('Número', 40, doc.y, { continued: true, width: 70 });
  doc.text('Hora', { continued: true, width: 45 });
  doc.text('Tipo', { continued: true, width: 90 });
  doc.text('Localidad', { continued: true, width: 90 });
  doc.text('Estado', { continued: true, width: 60 });
  doc.text('Descripción', { width: 200 });
  doc.font('Helvetica').moveDown(0.3);

  for (const a of actas) {
    const hora = new Date(a.fecha_hora).toISOString().slice(11, 16);
    const y = doc.y;
    doc.fontSize(8);
    doc.text(a.numero_acta, 40, y, { continued: true, width: 70 });
    doc.text(hora, { continued: true, width: 45 });
    doc.text(a.tipo_evento?.nombre ?? '—', { continued: true, width: 90 });
    doc.text(a.localidad, { continued: true, width: 90 });
    doc.text(a.estado, { continued: true, width: 60 });
    doc.text(a.descripcion, { width: 200 });
  }
  if (actas.length === 0) doc.moveDown().fontSize(9).text('Sin intervenciones en la franja.', { align: 'center' });

  doc.end();
  return actas.length;
}

export { LOGO_PRINCIPAL };
export { AppError };
