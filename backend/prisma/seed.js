import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Tipos de evento iniciales — docs/05-DATOS.md §5 "Datos iniciales".
const TIPOS_EVENTO_INICIALES = [
  'Accidente vial',
  'Búsqueda y rescate',
  'Asistencia climática',
  'Control de vectores',
  'Incendio',
  'Otro',
];

const COSTO_BCRYPT = 12; // docs/10-SEGURIDAD.md §4 (costo 12 o más)
const CLAVE_MINIMA = 10; // docs/10-SEGURIDAD.md §4 (mínimo 10 caracteres)

function requerirEnv(nombre) {
  const valor = process.env[nombre];
  if (!valor || !valor.trim()) {
    throw new Error(`Falta la variable de entorno ${nombre}.`);
  }
  return valor.trim();
}

async function main() {
  // Usuario ADMIN inicial. `usuario` y `clave` (contraseña temporal) desde variables de entorno.
  // Sin valores por defecto para secretos; nunca se sube `.env`. `clave_hash` nunca se loguea.
  const adminUsuario = requerirEnv('ADMIN_USUARIO');
  const adminClave = requerirEnv('ADMIN_CLAVE');
  if (adminClave.length < CLAVE_MINIMA) {
    throw new Error(`ADMIN_CLAVE debe tener al menos ${CLAVE_MINIMA} caracteres.`);
  }

  // Datos no sensibles del admin. No son datos reales: placeholders a completar.
  // (La contraseña temporal se cambia en el primer ingreso en el Prompt 4; `05-DATOS.md` §5.)
  const nombre = process.env.ADMIN_NOMBRE?.trim() || 'Administrador';
  const apellido = process.env.ADMIN_APELLIDO?.trim() || 'SIG-DC';
  const dni = process.env.ADMIN_DNI?.trim() || '[DNI_ADMIN]';

  const claveHash = await bcrypt.hash(adminClave, COSTO_BCRYPT);

  await prisma.usuarios.upsert({
    where: { usuario: adminUsuario },
    update: {}, // idempotente: no pisar contraseña ni datos si ya existe
    create: {
      nombre,
      apellido,
      dni,
      usuario: adminUsuario,
      clave_hash: claveHash,
      rol: 'ADMIN',
      activo: true,
    },
  });

  for (const nombreTipo of TIPOS_EVENTO_INICIALES) {
    await prisma.tipos_evento.upsert({
      where: { nombre: nombreTipo },
      update: {},
      create: { nombre: nombreTipo, activo: true },
    });
  }

  console.log(`Seed OK: ADMIN '${adminUsuario}' (clave_hash bcrypt, no mostrada) + ${TIPOS_EVENTO_INICIALES.length} tipos de evento.`);
}

main()
  .catch((error) => {
    console.error('Seed falló:', error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
