import PDFDocument from 'pdfkit';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { descifrar } from '../utils/cifrado.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Ficha individual de siniestro en PDF (RF26). `02`/`10`. logo `marca`.
// datos de personas asistidas SOLO para roles autorizados + se registra la descarga en auditoría. no en listados. no clave_hash.
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PRINCIPAL = path.join(__dirname, 'logo-principal.png');

const PUEDE_VER_PERSONAS = ['ADMIN', 'DESPACHO']; // `02-REQUERIMIENTOS` §3; OPERADOR solo sus actas + no esta ficha

export async function generarFichaSiniestroPDF(res, id, usuario) {
  if (!['ADMIN', 'DESPACHO'].includes(usuario.rol)) throw new AppError(403, 'SIN_PERMISO', 'No tenés permiso.'); // RF26 DESPACHO/ADMIN

  const acta = await prisma.intervenciones.findUnique({
    where: { id },
    include: { tipo_evento: true, personal: true, personas_asistidas: true },
  });
  if (!acta) throw new AppError(404, 'NO_ENCONTRADO', 'Acta no encontrada.');

  const puedeVerPersonas = PUEDE_VER_PERSONAS.includes(usuario.rol);

  // auditoría de descarga (sin datos sensibles descifrados)
  try {
    await registrarAuditoria({ usuarioId: usuario.id, accion: 'FICHA_SINIESTRO_DESCARGADA', entidad: 'intervenciones', entidadId: id, detalle: { numero_acta: acta.numero_acta, incluye_personas_asistidas: puedeVerPersonas } });
  } catch { /* no rompe */ }

  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="ficha-${acta.numero_acta}.pdf"`);
  doc.pipe(res);

  try { doc.image(LOGO_PRINCIPAL, { fit: [60, 60] }); } catch { /* */ }
  doc.fontSize(16).text('SIG-DC · Ficha de siniestro / rescate', { align: 'center' });
  doc.moveDown();
  doc.fontSize(11);
  doc.text(`Número de acta: ${acta.numero_acta}`);
  doc.text(`Fecha: ${new Date(acta.fecha_hora).toLocaleString('es-AR', { timeZone: 'America/Argentina/Catamarca' })}`);
  doc.text(`Tipo: ${acta.tipo_evento?.nombre ?? '—'}`);
  doc.text(`Localidad: ${acta.localidad}`);
  if (acta.direccion_referencia) doc.text(`Referencia: ${acta.direccion_referencia}`);
  if (acta.latitud != null && acta.longitud != null) doc.text(`Ubicación: ${acta.latitud}, ${acta.longitud}`);
  doc.text(`Estado: ${acta.estado}`);
  doc.moveDown(0.5).text(`Descripción: ${acta.descripcion}`);

  // personal
  doc.moveDown(0.5).font('Helvetica-Bold').text('Personal interviniente'); doc.font('Helvetica').fontSize(10);
  if (acta.personal?.length) for (const p of acta.personal) doc.text(`- ${p.funcion ?? ''}`);
  else doc.text('- sin personal');

  // personas asistidas SOLO roles autorizados
  if (puedeVerPersonas) {
    doc.moveDown(0.5).font('Helvetica-Bold').fontSize(11).text('Personas asistidas'); doc.font('Helvetica').fontSize(10);
    if (acta.personas_asistidas?.length) {
      for (const p of acta.personas_asistidas) {
        const nombre = p.nombre_enc ? descifrar(p.nombre_enc) : '—';
        const dni = p.dni_enc ? descifrar(p.dni_enc) : null;
        const salud = p.estado_salud_enc ? descifrar(p.estado_salud_enc) : null;
        const obs = p.observaciones_enc ? descifrar(p.observaciones_enc) : null;
        doc.text(`- ${nombre}${dni ? ' · DNI ' + dni : ''}${p.edad != null ? ' · ' + p.edad + ' años' : ''}${salud ? ' · ' + salud : ''}${obs ? ' · ' + obs : ''}${p.derivado_a ? ' · derivado a ' + p.derivado_a : ''}`);
      }
    } else doc.text('- sin personas asistidas');
    doc.fontSize(8).fillColor('grey').text('Datos sensibles. No se guardan descifrados en auditoría.');
  } else {
    doc.moveDown(0.5).fontSize(9).fillColor('grey').text('Personas asistidas: no incluidas (rol no autorizado).');
  }

  doc.end();
}
