import { config as dotenvConfig } from "dotenv";
dotenvConfig({ path: ".env.local" });
dotenvConfig({ path: ".env" });

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not configured.");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  for (const slug of ["park-house-about", "the-rest-about"]) {
    const section = await prisma.section.findUnique({ where: { slug } });
    console.log(slug, "=>", section?.metadata);
  }
}

main().finally(() => prisma.$disconnect());
