import { config as dotenvConfig } from "dotenv";
dotenvConfig({ path: ".env.local" });
dotenvConfig({ path: ".env" });

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { DEFAULT_FEATURE_GROUPS_BY_PROPERTY } from "../lib/defaultFeatureGroups";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not configured.");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

// Only writes the `metadata.featureGroups` key for each `${property}-about`
// section. Does not touch images, title, description, or any other field,
// and only fills in featureGroups if the section doesn't already have some.
async function main() {
  for (const [propertySlug, featureGroups] of Object.entries(DEFAULT_FEATURE_GROUPS_BY_PROPERTY)) {
    const slug = `${propertySlug}-about`;
    const section = await prisma.section.findUnique({ where: { slug } });
    if (!section) {
      console.log(`Skip ${slug} — section not found`);
      continue;
    }

    const existing = (() => {
      try {
        return JSON.parse(section.metadata ?? "{}");
      } catch {
        return {};
      }
    })();

    if (Array.isArray(existing.featureGroups) && existing.featureGroups.length > 0) {
      console.log(`Skip ${slug} — featureGroups already set (${existing.featureGroups.length} groups)`);
      continue;
    }

    const updatedMetadata = JSON.stringify({ ...existing, featureGroups });
    await prisma.section.update({
      where: { slug },
      data: { metadata: updatedMetadata },
    });
    console.log(`Updated ${slug} — added ${featureGroups.length} feature groups`);
  }
}

main().finally(() => prisma.$disconnect());
