import { PrismaClient } from "@prisma/client";

/**
 * Prisma Client singleton.
 *
 * In development Next.js hot-reloads modules, which would otherwise create a
 * new client (and a new connection pool) on every reload. Cache it on the
 * global object to keep a single instance.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
