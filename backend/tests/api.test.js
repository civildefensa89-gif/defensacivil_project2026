import { test, expect, beforeAll, beforeEach, afterAll } from '@jest/globals';
import bcrypt from 'bcrypt';
import { crearApp } from '../src/app.js';
import { limpiarBase, prisma } from './helpers/db.js';

let app; let request;

const auth = (t) => ({ Authorization: `Bearer ${t}` });

async function crearUsuario(rol, usuario, clave, dni) {
  return prisma.usuarios.create({
    data: { nombre: 'N', apellido: 'A', dni, usuario, clave_hash: await bcrypt.hash(clave, 12), rol, activo: true },
  });
}

async function login(usuario, clave) {
  const r = await request(app).post('/api/auth/login').send({ usuario, clave });
  return r.body?.datos?.token;
}

async function crearTipo(nombre = 'Accidente vial') {
  return prisma.tipos_evento.create({ data: { nombre, activo: true } });
}

const actaBase = (tipoEventoId) => ({
  fecha_hora: '2026-03-14T18:30:00Z', tipo_evento_id: tipoEventoId, descripcion: 'Vuelco', localidad: 'Tinogasta', canal_registro: 'WEB',
});

beforeAll(async () => {
  app = crearApp();
  request = (await import('supertest')).default;
});

beforeEach(async () => { await limpiarBase(); });
afterAll(async () => { await prisma.$disconnect(); });

// ---------- RF01 · login correcto e incorrecto ----------
test('login correcto devuelve token; nunca clave_hash', async () => {
  await crearUsuario('ADMIN', 'admin1', 'Admin-clave-123', 'DNI1');
  const r = await request(app).post('/api/auth/login').send({ usuario: 'admin1', clave: 'Admin-clave-123' });
  expect(r.status).toBe(200);
  expect(r.body.ok).toBe(true);
  expect(typeof r.body.datos.token).toBe('string');
  expect(JSON.stringify(r.body)).not.toContain('clave_hash');
});

test('login incorrecto -> 401', async () => {
  await crearUsuario('ADMIN', 'admin1', 'Admin-clave-123', 'DNI1');
  const r = await request(app).post('/api/auth/login').send({ usuario: 'admin1', clave: 'mala' });
  expect(r.status).toBe(401);
  expect(r.body.ok).toBe(false);
  expect(r.body.error.codigo).toBe('NO_AUTENTICADO');
  expect(JSON.stringify(r.body)).not.toContain('clave_hash');
});

test('login con usuario inexistente -> 401 genérico', async () => {
  const r = await request(app).post('/api/auth/login').send({ usuario: 'no-existe', clave: 'x' });
  expect(r.status).toBe(401);
  expect(r.body.error.mensaje).toBe('Usuario o contraseña incorrectos.');
});

// ---------- acceso sin token ----------
test('acceso sin token -> 401', async () => {
  expect((await request(app).get('/api/auth/me')).status).toBe(401);
  expect((await request(app).get('/api/intervenciones')).status).toBe(401);
  expect((await request(app).get('/api/usuarios')).status).toBe(401);
  expect((await request(app).post('/api/intervenciones').send({})).status).toBe(401);
});

test('token inválido -> 401', async () => {
  expect((await request(app).get('/api/auth/me').set('Authorization', 'Bearer abc.def.ghi')).status).toBe(401);
});

// ---------- RF03 · acceso con rol incorrecto ----------
test('rol incorrecto -> 403', async () => {
  await crearUsuario('OPERADOR', 'op1', 'Operador-clave-1', 'DNI2');
  const token = await login('op1', 'Operador-clave-1');
  // solo ADMIN gestiona usuarios
  expect((await request(app).get('/api/usuarios').set(auth(token))).status).toBe(403);
  expect((await request(app).post('/api/usuarios').set(auth(token)).send({})).status).toBe(403);
  // solo ADMIN crea tipos de evento
  expect((await request(app).post('/api/tipos-evento').set(auth(token)).send({ nombre: 'X' })).status).toBe(403);
});

// ---------- RF05/RF06 · creación de acta con número correlativo ----------
test('creación de acta con número correlativo AAAA-NNNN', async () => {
  await crearUsuario('DESPACHO', 'des1', 'Despacho-clave-1', 'DNI3');
  const token = await login('des1', 'Despacho-clave-1');
  const tipo = await crearTipo();

  const a1 = await request(app).post('/api/intervenciones').set(auth(token)).send(actaBase(tipo.id));
  const a2 = await request(app).post('/api/intervenciones').set(auth(token)).send(actaBase(tipo.id));

  expect(a1.status).toBe(201);
  expect(a2.status).toBe(201);
  expect(a1.body.datos.numero_acta).toBe('2026-0001');
  expect(a2.body.datos.numero_acta).toBe('2026-0002');
  expect(a1.body.datos.estado).toBe('ABIERTA');
});

// ---------- OPERADOR no ve/edita actas ajenas ----------
test('OPERADOR no ve acta ajena; solo propias', async () => {
  const admin = await crearUsuario('ADMIN', 'admin1', 'Admin-clave-123', 'DNI4');
  const op = await crearUsuario('OPERADOR', 'op1', 'Operador-clave-1', 'DNI5');
  void admin; void op;
  const adminToken = await login('admin1', 'Admin-clave-123');
  const opToken = await login('op1', 'Operador-clave-1');
  const tipo = await crearTipo();

  // acta creada por ADMIN
  const ajena = await request(app).post('/api/intervenciones').set(auth(adminToken)).send(actaBase(tipo.id));
  const idAjena = ajena.body.datos.id;
  // acta propia del OPERADOR
  const propia = await request(app).post('/api/intervenciones').set(auth(opToken)).send(actaBase(tipo.id));
  const idPropia = propia.body.datos.id;

  // no ve acta ajena
  expect((await request(app).get(`/api/intervenciones/${idAjena}`).set(auth(opToken))).status).toBe(403);
  // no edita acta ajena
  expect((await request(app).patch(`/api/intervenciones/${idAjena}`).set(auth(opToken)).send({ descripcion: 'x' })).status).toBe(403);
  // ve propia
  expect((await request(app).get(`/api/intervenciones/${idPropia}`).set(auth(opToken))).status).toBe(200);
  // listado solo propias
  const list = await request(app).get('/api/intervenciones').set(auth(opToken));
  expect(list.body.datos.datos.every((a) => a.registrado_por === op.id)).toBe(true);
});

// ---------- RF07 · personas asistidas se guardan cifradas ----------
test('personas asistidas se guardan cifradas; descifrado solo detalle; nunca listados', async () => {
  await crearUsuario('ADMIN', 'admin1', 'Admin-clave-123', 'DNI6');
  const token = await login('admin1', 'Admin-clave-123');
  const tipo = await crearTipo();

  const acta = await request(app).post('/api/intervenciones').set(auth(token)).send(actaBase(tipo.id));
  const id = acta.body.datos.id;

  const persona = await request(app).post(`/api/intervenciones/${id}/personas-asistidas`).set(auth(token))
    .send({ nombre: 'Juan Perez', dni: '30123456', estado_salud: 'herido leve', observaciones: 'obs sensible', edad: 35 });
  expect(persona.status).toBe(201);

  // en la base: *_enc con enc:v1, sin texto claro
  const raw = await prisma.personas_asistidas.findFirst({ where: { intervencion_id: id } });
  expect(raw.nombre_enc.startsWith('enc:v1:')).toBe(true);
  expect(raw.dni_enc.startsWith('enc:v1:')).toBe(true);
  expect(raw.estado_salud_enc.startsWith('enc:v1:')).toBe(true);
  expect(raw.observaciones_enc.startsWith('enc:v1:')).toBe(true);
  const cruda = JSON.stringify(raw);
  expect(cruda).not.toContain('Juan Perez');
  expect(cruda).not.toContain('30123456');
  expect(cruda).not.toContain('herido leve');

  // descifrado en el detalle del acta
  const detalle = await request(app).get(`/api/intervenciones/${id}`).set(auth(token));
  const personas = detalle.body.datos.personas_asistidas;
  expect(personas.some((p) => p.nombre === 'Juan Perez' && p.dni === '30123456' && p.estado_salud === 'herido leve')).toBe(true);
  expect(JSON.stringify(detalle.body)).not.toContain('_enc');

  // NUNCA en listados
  const listado = await request(app).get('/api/intervenciones').set(auth(token));
  expect(JSON.stringify(listado.body)).not.toContain('Juan Perez');
  expect('personas_asistidas' in listado.body.datos.datos[0]).toBe(false);

  // auditoría sin datos sensibles
  const aud = await prisma.auditoria.findMany({ where: { entidad: 'personas_asistidas' } });
  expect(aud.length).toBeGreaterThan(0);
  expect(JSON.stringify(aud)).not.toMatch(/Juan Perez|30123456|herido/i);
});
