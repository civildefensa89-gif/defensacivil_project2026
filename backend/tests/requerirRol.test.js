import { test, expect } from '@jest/globals';
import { requerirRol } from '../src/middlewares/requerirRol.js';

function correr(req) {
  return new Promise((resolve) => {
    requerirRol('ADMIN', 'DESPACHO')(req, {}, (err) => resolve(err ?? null));
  });
}

test('requerirRol: sin sesión -> 401', async () => {
  const err = await correr({});
  expect(err.status).toBe(401);
  expect(err.codigo).toBe('NO_AUTENTICADO');
});

test('requerirRol: rol no autorizado -> 403', async () => {
  const err = await correr({ usuario: { rol: 'OPERADOR' } });
  expect(err.status).toBe(403);
  expect(err.codigo).toBe('SIN_PERMISO');
});

test('requerirRol: rol autorizado -> pasa', async () => {
  const err = await correr({ usuario: { rol: 'DESPACHO' } });
  expect(err).toBeNull();
});
