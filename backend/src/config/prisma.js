import { PrismaClient } from '@prisma/client';

// Cliente Prisma reutilizable (docs/04-ARQUITECTURA.md, src/config/).
// Singleton para no abrir demasiadas conexiones, sobre todo en `dev` con recarga.
const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
