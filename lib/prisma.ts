import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createUnavailablePrismaClient() {
  return new Proxy({} as PrismaClient, {
    get(_target, prop) {
      if (prop === "$connect" || prop === "$disconnect" || prop === "$transaction" || prop === "$executeRaw" || prop === "$queryRaw") {
        return async () => {
          throw new Error("DATABASE_URL is not configured. Set it in Vercel / your local env before using database features.");
        };
      }

      return async () => {
        throw new Error("DATABASE_URL is not configured. Set it in Vercel / your local env before using database features.");
      };
    },
  });
}

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    return createUnavailablePrismaClient();
  }

  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
