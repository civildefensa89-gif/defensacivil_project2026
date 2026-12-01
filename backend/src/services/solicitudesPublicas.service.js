import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/AppError.js';
import { cifrar } from '../utils/cifrado.js';
import { hashConClave } from '../utils/hash.js';
import { generarCodigoSeguimiento } from '../utils/codigos.js';
import { registrarAuditoria } from '../utils/auditoria.js';

// Canal ciudadano público (RF11/RF13/RF18, docs/05-DATOS.md `solicitudes_ciudadanas`, `bloqueos`, docs/10-SEGURIDAD.md).
// NO autenticado. Nada se descarta automáticamente (estado RECIBIDA; decisión humana en Despacho).
// `nombre_enc`/`telefono_enc` cifrados; `telefono_hash`/`dispositivo_hash` con clave; nunca datos personales en salidas.
const ENTIDAD = 'solicitudes_ciudadanas';
const LIMITE_ALERTAS_POR_HORA = 3; // docs/10-SEGURIDAD.md §6 (ajustable); por dispositivo y por teléfono

// Bloqueo + rate limit en memoria (no hay tabla de intentos; `bloqueos` es otra cosa).
const intentos = new Map(); // key -> [timestamps ms]
const HORA_MS = 60 * 60 * 1000;

function claveDevice(h) { return `d:${h}`; }
function claveTel(h) { return `t:${h}`; }

function dentroDeLimite(key) {
  const ahora = Date.now();
  const lista = (intentos.get(key) ?? []).filter((t) => ahora - t < HORA_MS);
  intentos.set(key, lista);
  return lista.length < LIMITE_ALERTAS_POR_HORA;
}
function registrarIntento(key) {
  const lista = intentos.get(key) ?? [];
  lista.push(Date.now());
  intentos.set(key, lista);
}

async function verificarNoBloqueado(telefonoHash, dispositivoHash) {
  const or = [{ tipo: 'TELEFONO', valor_hash: telefonoHash }]; // `tipo_bloqueo`: TELEFONO | DISPOSITIVO
  if (dispositivoHash) or.push({ tipo: 'DISPOSITIVO', valor_hash: dispositivoHash });
  const bloqueos = await prisma.bloqueos.findMany({ where: { OR: or } });
  const ahora = new Date();
  // `vigente_hasta` vacío = permanente; si tiene fecha, debe ser futura
  const activo = bloqueos.find((b) => !b.vigente_hasta || new Date(b.vigente_hasta) > ahora);
  if (activo) throw new AppError(403, 'BLOQUEADO', 'No se puede enviar la alerta en este momento.');
}

// Zona de cobertura configurable (docs/10-SEGURIDAD.md §5). NO se inventa; si no se configura, no se filtra por zona.
function dentroDeZonaCobertura(lat, lng) {
  const latC = num(process.env.ZONA_COBERTURA_LATITUD);
  const lngC = num(process.env.ZONA_COBERTURA_LONGITUD);
  const radioKm = num(process.env.ZONA_COBERTURA_RADIO_KM);
  if (lat == null || lng == null) return true; // ubicación opcional
  if (latC == null || lngC == null || radioKm == null) return true; // sin config, no se inventa zona
  return distanciaKm(lat, lng, latC, lngC) <= radioKm;
}
function num(v) { const n = Number(v); return v == null || v === '' || Number.isNaN(n) ? null : n; }
function distanciaKm(lat1, lng1, lat2, lng2) {
  const R = 6371; const dLat = rad(lat2 - lat1); const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
function rad(d) { return (d * Math.PI) / 180; }

export async function crearSolicitudPublica(datos) {
  const {
    tipo_emergencia, descripcion, localidad, direccion, latitud, longitud,
    nombre, telefono, hay_personas_en_riesgo, canal_origen, dispositivo,
  } = datos;

  // rango + zona de cobertura
  if (latitud != null && (latitud < -90 || latitud > 90)) throw new AppError(400, 'VALIDACION', 'Ubicación inválida.');
  if (longitud != null && (longitud < -180 || longitud > 180)) throw new AppError(400, 'VALIDACION', 'Ubicación inválida.');
  if (!dentroDeZonaCobertura(latitud, longitud)) throw new AppError(400, 'VALIDACION', 'La ubicación está fuera de la zona de cobertura.');

  const telefonoHash = hashConClave(telefono);
  const dispositivoHash = hashConClave(dispositivo ?? null);

  // bloqueo antes de aceptar
  await verificarNoBloqueado(telefonoHash, dispositivoHash);

  // anti-abuso: máx 3 alertas por hora por dispositivo y por teléfono
  if (dispositivoHash && !dentroDeLimite(claveDevice(dispositivoHash))) {
    throw new AppError(429, 'DEMASIADAS_SOLICITUDES', 'Demasiadas alertas desde este dispositivo. Reintentá más tarde.');
  }
  if (telefonoHash && !dentroDeLimite(claveTel(telefonoHash))) {
    throw new AppError(429, 'DEMASIADAS_SOLICITUDES', 'Demasiadas alertas desde este teléfono. Reintentá más tarde.');
  }

  // código único
  let codigo_seguimiento;
  for (let i = 0; i < 5; i++) {
    codigo_seguimiento = generarCodigoSeguimiento();
    const existe = await prisma.solicitudes_ciudadanas.findUnique({ where: { codigo_seguimiento }, select: { id: true } });
    if (!existe) break;
  }

  const creada = await prisma.solicitudes_ciudadanas.create({
    data: {
      codigo_seguimiento,
      nombre_enc: cifrar(nombre),
      telefono_enc: cifrar(telefono),
      telefono_hash: telefonoHash,
      dispositivo_hash: dispositivoHash,
      tipo_emergencia,
      descripcion,
      localidad: localidad ?? null,
      direccion: direccion ?? null,
      latitud: latitud ?? null,
      longitud: longitud ?? null,
      hay_personas_en_riesgo,
      canal_origen,
      estado: 'RECIBIDA', // nada se descarta automáticamente; decisión humana
    },
    select: { id: true, codigo_seguimiento: true, creado_en: true, estado: true }, // sin datos personales
  });

  // registrar intentos (anti-abuso) tras aceptar
  if (dispositivoHash) registrarIntento(claveDevice(dispositivoHash));
  registrarIntento(claveTel(telefonoHash));

  // auditoría sin datos sensibles; usuario_id vacío (ciudadano/sistema)
  try {
    await registrarAuditoria({
      usuarioId: null, accion: 'SOLICITUD_CREADA', entidad: ENTIDAD, entidadId: creada.id,
      detalle: { tipo_emergencia, canal_origen, hay_personas_en_riesgo }, // sin nombre/teléfono/ubicación fina
    });
  } catch { /* auditoría no rompe; sin detalle técnico */ }

  // respuesta pública mínima; no devuelve datos personales
  return { codigo_seguimiento: creada.codigo_seguimiento, estado: creada.estado, fecha: creada.creado_en };
}

// GET /api/publico/solicitudes/:codigo -> SOLO estado y fecha; nunca datos personales.
export async function consultarEstadoPublico(codigo) {
  const s = await prisma.solicitudes_ciudadanas.findUnique({
    where: { codigo_seguimiento: codigo },
    select: { estado: true, creado_en: true }, // solo estado + fecha
  });
  if (!s) throw new AppError(404, 'NO_ENCONTRADO', 'Código de seguimiento no encontrado.');
  return { estado: s.estado, fecha: s.creado_en };
}
