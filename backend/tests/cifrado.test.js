import { test, expect, beforeAll } from '@jest/globals';
import crypto from 'node:crypto';
import { cifrar, descifrar, esCifrado } from '../src/utils/cifrado.js';

beforeAll(() => {
  process.env.CLAVE_CIFRADO_DATOS = crypto.randomBytes(32).toString('base64'); // 32 bytes base64, AES-256
});

test('AES-256-GCM: cifrar y descifrar devuelve el original', () => {
  const original = 'Juan Pérez · DNI 30123456 · herido leve';
  const cifrado = cifrar(original);
  expect(cifrado).not.toBe(original);
  expect(descifrar(cifrado)).toBe(original);
});

test('formato enc:v1:... y no contiene texto en claro', () => {
  const cifrado = cifrar('estado de salud sensible');
  expect(cifrado.startsWith('enc:v1:')).toBe(true);
  expect(esCifrado(cifrado)).toBe(true);
  expect(cifrado.split(':')).toHaveLength(5); // enc:v1:iv:authTag:ciphertext
  expect(cifrado).not.toContain('sensible');
});

test('IV aleatorio: dos cifrados del mismo dato difieren', () => {
  expect(cifrar('hola')).not.toBe(cifrar('hola'));
});

test('un dato alterado falla (GCM authTag)', () => {
  const cifrado = cifrar('dato sensible');
  const partes = cifrado.split(':');
  // alterar el ciphertext (último segmento)
  const tamperedCipher = [...partes];
  tamperedCipher[4] = Buffer.from('alterado').toString('base64');
  expect(() => descifrar(tamperedCipher.join(':'))).toThrow();
  // alterar el authTag
  const tamperedTag = [...partes];
  tamperedTag[3] = Buffer.from(crypto.randomBytes(16)).toString('base64');
  expect(() => descifrar(tamperedTag.join(':'))).toThrow();
  // alterar el iv
  const tamperedIv = [...partes];
  tamperedIv[2] = Buffer.from(crypto.randomBytes(12)).toString('base64');
  expect(() => descifrar(tamperedIv.join(':'))).toThrow();
});

test('descifrar rechaza valores sin formato enc:v1', () => {
  expect(() => descifrar('texto en claro')).toThrow();
  expect(() => descifrar('enc:v1:faltan-partes')).toThrow();
});

test('null/undefined/vacío', () => {
  expect(cifrar(null)).toBeNull();
  expect(cifrar(undefined)).toBeNull();
  expect(cifrar('')).toBeNull();
  expect(descifrar(null)).toBeNull();
  expect(descifrar(undefined)).toBeNull();
});

test('no re-cifra un valor ya cifrado', () => {
  const cifrado = cifrar('x');
  expect(cifrar(cifrado)).toBe(cifrado);
});
