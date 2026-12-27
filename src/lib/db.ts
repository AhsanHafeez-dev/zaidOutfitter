import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var __apexPrisma: PrismaClient | undefined;
}

export function getPrisma(): PrismaClient {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured. Set it in .env to use the store.");
  }
  if (!global.__apexPrisma) {
    global.__apexPrisma = new PrismaClient();
  }
  return global.__apexPrisma;
}

export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}
