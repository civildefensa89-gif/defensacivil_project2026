// `npm test` — Jest + Supertest contra una base de datos de PRUEBA SEPARADA.
// PostgreSQL embebida (devDependency `embedded-postgres`, solo tests; no toca la base de desarrollo).
// DATABASE_URL -> .../sigdc_test. prisma migrate deploy + prisma db seed. Limpieza entre tests (ver tests/helpers/db.js).
import EmbeddedPostgres from 'embedded-postgres';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const backend = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = 5499;
const TEST_DATABASE_URL = `postgresql://postgres:postgres@localhost:${port}/sigdc_test`;

const testEnv = {
  ...process.env,
  NODE_ENV: 'test',
  DATABASE_URL: TEST_DATABASE_URL,
  JWT_SECRET: 'test-jwt-secret-provisorio',
  JWT_EXPIRA_EN: '8h',
  CLAVE_CIFRADO_DATOS: crypto.randomBytes(32).toString('base64'), // clave de test, no real
  ADMIN_USUARIO: 'admin',
  ADMIN_CLAVE: 'Admin-temp-12345',
  ADMIN_NOMBRE: 'Administrador',
  ADMIN_APELLIDO: 'SIG-DC',
  ADMIN_DNI: '[DNI_ADMIN]',
};

const pg = new EmbeddedPostgres({
  databaseDir: path.join(backend, '.pg-test'),
  user: 'postgres',
  password: 'postgres',
  port,
  persistent: false,
});

let exitCode = 0;
try {
  await pg.initialise();
  await pg.start();
  await pg.createDatabase('sigdc_test'); // base de prueba separada

  const prismaBin = path.join(backend, 'node_modules', 'prisma', 'build', 'index.js');
  execFileSync(process.execPath, [prismaBin, 'migrate', 'deploy'], { cwd: backend, env: testEnv, stdio: 'inherit' });
  execFileSync(process.execPath, [prismaBin, 'db', 'seed'], { cwd: backend, env: testEnv, stdio: 'inherit' });

  const jestBin = path.join(backend, 'node_modules', 'jest', 'bin', 'jest.js');
  execFileSync(
    process.execPath,
    ['--experimental-vm-modules', jestBin, '--runInBand', '--passWithNoTests'],
    { cwd: backend, env: testEnv, stdio: 'inherit' },
  );
} catch (error) {
  exitCode = typeof error?.status === 'number' ? error.status : 1;
} finally {
  await pg.stop().catch(() => {});
}

process.exitCode = exitCode;
