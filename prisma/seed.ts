import { config as dotenvConfig } from "dotenv";
dotenvConfig({ path: ".env.local" });
dotenvConfig({ path: ".env" });

import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  authToken: process.env.TURSO_AUTH_TOKEN || undefined,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database…");

  // ── Admin user ──────────────────────────────────────────────────────────────
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? "admin@example.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "changeme";
  const hashed = await bcrypt.hash(adminPassword, 12);
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, password: hashed },
  });
  console.log(`  Admin user: ${adminEmail}`);

  // ── Site config ─────────────────────────────────────────────────────────────
  const siteConfigs: { key: string; value: string }[] = [
    { key: "site_name", value: "Skye House Retreats" },
    { key: "site_tagline", value: "Isle of Skye, Scotland" },
    { key: "contact_email", value: "" },
    { key: "contact_phone", value: "" },
    { key: "meta_description", value: "Self-catering cottage, annex and B&B on the Isle of Skye." },
  ];
  for (const cfg of siteConfigs) {
    await prisma.siteConfig.upsert({
      where: { key: cfg.key },
      update: {},
      create: cfg,
    });
  }
  console.log("  Site config seeded");

  // ── Properties ──────────────────────────────────────────────────────────────
  // Cottage
  const cottage = await prisma.property.upsert({
    where: { slug: "cottage" },
    update: {},
    create: {
      slug: "cottage",
      name: "The Cottage",
      type: "property",
      isActive: true,
      nightlyRate: 15000, // £150/night default
      minNights: 2,
      order: 0,
    },
  });
  console.log(`  Property: ${cottage.name}`);

  // Annex
  const annex = await prisma.property.upsert({
    where: { slug: "annex" },
    update: {},
    create: {
      slug: "annex",
      name: "The Annex",
      type: "property",
      isActive: true,
      nightlyRate: 10000, // £100/night default
      minNights: 2,
      order: 1,
    },
  });
  console.log(`  Property: ${annex.name}`);

  // BnB group (toggled off until they're ready)
  const bnb = await prisma.property.upsert({
    where: { slug: "bnb" },
    update: {},
    create: {
      slug: "bnb",
      name: "B&B",
      type: "group",
      isActive: false,
      order: 2,
    },
  });
  console.log(`  Property: ${bnb.name} (inactive)`);

  // BnB rooms
  const bnbRooms = [
    { slug: "bnb-room-1", name: "Room 1", order: 0 },
    { slug: "bnb-room-2", name: "Room 2", order: 1 },
    { slug: "bnb-room-3", name: "Room 3", order: 2 },
  ];
  for (const room of bnbRooms) {
    const r = await prisma.property.upsert({
      where: { slug: room.slug },
      update: {},
      create: {
        slug: room.slug,
        name: room.name,
        type: "room",
        parentId: bnb.id,
        isActive: false,
        nightlyRate: 8000, // £80/night default
        minNights: 1,
        order: room.order,
      },
    });
    console.log(`  Room: ${r.name}`);
  }

  // ── Placeholder sections for each property ─────────────────────────────────
  const propertySlugs = ["cottage", "annex", "bnb"];
  const sectionTypes = ["hero", "about", "location"];

  for (const prop of propertySlugs) {
    for (let i = 0; i < sectionTypes.length; i++) {
      const type = sectionTypes[i];
      const slug = `${prop}-${type}`;
      const existingSection = await prisma.section.findUnique({ where: { slug } });
      if (!existingSection) {
        await prisma.section.create({
          data: {
            slug,
            name: `${prop.charAt(0).toUpperCase() + prop.slice(1)} – ${type.charAt(0).toUpperCase() + type.slice(1)}`,
            isVisible: true,
            order: i,
          },
        });
      }
    }
  }
  console.log("  Sections seeded");

  // ── Placeholder images (dev-only, picsum.photos) ───────────────────────────
  const placeholderImages: {
    sectionSlug: string;
    images: { seed: string; width: number; height: number; alt: string }[];
  }[] = [
    {
      sectionSlug: "cottage-hero",
      images: [{ seed: "cottage-hero", width: 1920, height: 1080, alt: "The Cottage" }],
    },
    {
      sectionSlug: "cottage-about",
      images: [
        { seed: "cottage-about-1", width: 1200, height: 800, alt: "Cottage interior" },
        { seed: "cottage-about-2", width: 800, height: 1067, alt: "Cottage bedroom" },
        { seed: "cottage-about-3", width: 1200, height: 800, alt: "Cottage living area" },
      ],
    },
    {
      sectionSlug: "cottage-location",
      images: [
        { seed: "cottage-location-1", width: 1200, height: 800, alt: "Cottage surroundings" },
        { seed: "cottage-location-2", width: 1200, height: 800, alt: "Local area" },
      ],
    },
    {
      sectionSlug: "annex-hero",
      images: [{ seed: "annex-hero", width: 1920, height: 1080, alt: "The Annex" }],
    },
    {
      sectionSlug: "annex-about",
      images: [
        { seed: "annex-about-1", width: 1200, height: 800, alt: "Annex interior" },
        { seed: "annex-about-2", width: 800, height: 1067, alt: "Annex bedroom" },
        { seed: "annex-about-3", width: 1200, height: 800, alt: "Annex living area" },
      ],
    },
    {
      sectionSlug: "annex-location",
      images: [
        { seed: "annex-location-1", width: 1200, height: 800, alt: "Annex surroundings" },
        { seed: "annex-location-2", width: 1200, height: 800, alt: "Local area" },
      ],
    },
    {
      sectionSlug: "bnb-hero",
      images: [{ seed: "bnb-hero", width: 1920, height: 1080, alt: "The B&B" }],
    },
    {
      sectionSlug: "bnb-about",
      images: [
        { seed: "bnb-about-1", width: 1200, height: 800, alt: "B&B interior" },
        { seed: "bnb-about-2", width: 800, height: 1067, alt: "B&B room" },
      ],
    },
  ];

  for (const { sectionSlug, images } of placeholderImages) {
    const section = await prisma.section.findUnique({ where: { slug: sectionSlug } });
    if (!section) continue;
    for (let i = 0; i < images.length; i++) {
      const { seed, width, height, alt } = images[i];
      const url = `https://picsum.photos/seed/${seed}/${width}/${height}`;
      await prisma.image.upsert({
        where: { publicId: url },
        update: {},
        create: { publicId: url, url, alt, width, height, resourceType: "image", order: i, sectionId: section.id },
      });
    }
  }
  console.log("  Placeholder images seeded");

  console.log("Done ✓");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
