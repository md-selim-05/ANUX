import { PrismaClient } from "@prisma/client";
const globalForPrisma = globalThis;
export const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prisma = prisma;
}
export async function connectToDb() {
    await prisma.$connect();
}
export function serializeForApi(value) {
    if (Array.isArray(value)) {
        return value.map(serializeForApi);
    }
    if (value && typeof value === "object" && !(value instanceof Date)) {
        const serialized = {};
        for (const [key, nestedValue] of Object.entries(value)) {
            if (key !== "id") {
                serialized[key] = serializeForApi(nestedValue);
            }
        }
        if ("id" in value) {
            serialized._id = serializeForApi(value.id);
        }
        return serialized;
    }
    return value;
}
