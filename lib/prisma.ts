import { PrismaClient } from "@/generated/prisma";

const globalForPrisma = globalThis as unknown as {
    prisma: PrismaClient | undefined;
    prismaDirect: PrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}

/**
 * Direct Postgres connection for interactive transactions.
 * The pooled Neon URL (pgbouncer=true) rejects them with P2028.
 */
export function getDirectPrisma() {
    const url = process.env.DATABASE_URL_UNPOOLED;
    if (!url) return null;

    if (!globalForPrisma.prismaDirect) {
        globalForPrisma.prismaDirect = new PrismaClient({ datasourceUrl: url });
    }

    return globalForPrisma.prismaDirect;
}

export default prisma;
