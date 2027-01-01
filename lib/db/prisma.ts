import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

let client: PrismaClient | null = null;

export function getPrisma() {
  if (client) {
    return client;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("Prisma is not configured.");
  }

  const adapter = new PrismaPg({ connectionString });
  client = new PrismaClient({ adapter });
  return client;
}
