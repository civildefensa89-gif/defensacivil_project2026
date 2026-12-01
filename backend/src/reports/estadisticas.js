import { prisma } from '../config/prisma.js';

// Datos para reportes (RF24-RF27) + `GET /api/reportes/estadisticas`. Sin datos sensibles. `no inventar`.
// "porcentaje de alertas falsas" (`02-RF27`): solicitudes `DESCARTADA` / total solicitudes. `no inventar`.
// período: mes | anio. `no inventar`.

export async function recolectarEstadisticas({ desde, hasta } = {}) {
  const where = {};
  if (desde || hasta) { where.fecha_hora = {}; if (desde) where.fecha_hora.gte = desde; if (hasta) where.fecha_hora.lte = hasta; }

  const [total, anuladas, porTipo, porLocalidad, porEstado] = await Promise.all([
    prisma.intervenciones.count({ where }),
    prisma.intervenciones.count({ where: { ...where, estado: 'ANULADA' } }),
    prisma.intervenciones.groupBy({ by: ['tipo_evento_id'], where, _count: { _all: true } }),
    prisma.intervenciones.groupBy({ by: ['localidad'], where, _count: { _all: true }, orderBy: { _count: { localidad: 'desc' } }, take: 20 }),
    prisma.intervenciones.groupBy({ by: ['estado'], where, _count: { _all: true } }),
  ]);

  // nombres de tipo
  const tipos = await prisma.tipos_evento.findMany({ select: { id: true, nombre: true } });
  const nombreTipo = new Map(tipos.map((t) => [t.id, t.nombre]));

  // solicitudes para porcentaje de alertas falsas
  const whereSol = {};
  if (desde || hasta) { whereSol.creado_en = {}; if (desde) whereSol.creado_en.gte = desde; if (hasta) whereSol.creado_en.lte = hasta; }
  const totalSolicitudes = await prisma.solicitudes_ciudadanas.count({ where: whereSol });
  const descartadas = await prisma.solicitudes_ciudadanas.count({ where: { ...whereSol, estado: 'DESCARTADA' } });

  return {
    total,
    anuladas,
    eventos_por_tipo: porTipo.map((x) => ({ tipo_evento_id: x.tipo_evento_id, tipo: nombreTipo.get(x.tipo_evento_id) ?? '—', total: x._count._all })),
    eventos_por_localidad: porLocalidad.map((x) => ({ localidad: x.localidad, total: x._count._all })),
    eventos_por_estado: porEstado.map((x) => ({ estado: x.estado, total: x._count._all })),
    solicitudes_total: totalSolicitudes,
    solicitudes_descartadas: descartadas,
    porcentaje_alertas_falsas: totalSolicitudes === 0 ? 0 : Math.round((descartadas / totalSolicitudes) * 10000) / 100,
    // sin datos sensibles de personas asistidas
  };
}

// período mensual/anual
export function rangoPeriodo(periodo, anio, mes) {
  const a = Number(anio); const m = Number(mes);
  if (periodo === 'anio') return { desde: new Date(Date.UTC(a, 0, 1)), hasta: new Date(Date.UTC(a + 1, 0, 1, 0, 0, 0, -1)) };
  // mes
  return { desde: new Date(Date.UTC(a, m - 1, 1)), hasta: new Date(Date.UTC(a, m, 1, 0, 0, 0, -1)) };
}
