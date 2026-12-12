import { prisma } from '../../src/config/prisma.js';

const TABLAS = [
  'auditoria', 'backups_log', 'personas_asistidas', 'intervencion_personal',
  'solicitudes_ciudadanas', 'intervenciones', 'bloqueos', 'usuarios', 'tipos_evento',
];

// Limpia la base de prueba entre tests (no toca _prisma_migrations).
export async function limpiarBase() {
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${TABLAS.map((t) => `"${t}"`).join(', ')} RESTART IDENTITY CASCADE`);
}

export { prisma };
