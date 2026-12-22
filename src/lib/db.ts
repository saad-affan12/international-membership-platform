import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["warn", "error"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      "PostgreSQL is not configured. Set DATABASE_URL in .env, start PostgreSQL, and run `npx prisma migrate deploy`."
    );
    this.name = "DatabaseNotConfiguredError";
  }
}

export async function assertDatabaseReady(): Promise<void> {
  if (!isDatabaseConfigured()) {
    throw new DatabaseNotConfiguredError();
  }
  await prisma.$queryRaw`SELECT 1`;
}
