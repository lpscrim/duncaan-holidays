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

  // ── Room sections for cottage & annex ──────────────────────────────────────
  const roomDefs = [
    {
      key: "master-bedroom",
      name: "Master Bedroom",
      title: "Master Bedroom",
      subtitle: "Your peaceful retreat",
      description: "A spacious and comfortable master bedroom finished to a high standard, with quality bedding, ample storage, and everything you need for a restful stay.",
      order: 0,
    },
    {
      key: "bathroom",
      name: "Bathroom",
      title: "Bathroom",
      subtitle: "Refresh and unwind",
      description: "A well-appointed bathroom featuring quality fixtures and all the essentials provided — towels, toiletries, and plenty of hot water.",
      order: 1,
    },
    {
      key: "kitchen",
      name: "Kitchen",
      title: "Kitchen",
      subtitle: "Everything you need",
      description: "A fully equipped kitchen with modern appliances, ample worktop space, and all the utensils needed for preparing home-cooked meals during your stay.",
      order: 2,
    },
  ];
  for (const prop of ["cottage", "annex"]) {
    for (const room of roomDefs) {
      const slug = `${prop}-${room.key}`;
      await prisma.section.upsert({
        where: { slug },
        update: {},
        create: {
          slug,
          name: `${prop.charAt(0).toUpperCase() + prop.slice(1)} – ${room.name}`,
          title: room.title,
          subtitle: room.subtitle,
          description: room.description,
          isVisible: true,
          order: room.order,
        },
      });
    }
  }
  console.log("  Sections seeded");

  // ── Placeholder images (dev-only, Unsplash) ────────────────────────────────
  // Cottage/rural/hotel photos from Unsplash. Replace with real uploads via admin.
  function unsplash(id: string, w: number, h: number) {
    return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&auto=format&q=80`;
  }

  const placeholderImages: {
    sectionSlug: string;
    images: { id: string; width: number; height: number; alt: string }[];
  }[] = [
    {
      sectionSlug: "cottage-hero",
      images: [{ id: "1564013799919-ab600027ffc6", width: 1920, height: 1080, alt: "The Cottage" }],
    },
    {
      sectionSlug: "cottage-about",
      images: [
        { id: "1555041469-a586c61ea9bc", width: 1200, height: 800, alt: "Cottage living room" },
        { id: "1631049307264-da0ec9d70304", width: 800, height: 1067, alt: "Cottage bedroom" },
        { id: "1484154218962-a197022b5858", width: 1200, height: 800, alt: "Cottage kitchen" },
        { id: "1568605114967-8130f3a36994", width: 1200, height: 800, alt: "Cottage exterior" },
      ],
    },
    {
      sectionSlug: "cottage-location",
      images: [
        { id: "1506905925346-21bda4d32df4", width: 1200, height: 800, alt: "Scenic landscape" },
        { id: "1476514525405-359f02b6f2e4", width: 1200, height: 800, alt: "Rolling countryside" },
      ],
    },
    {
      sectionSlug: "annex-hero",
      images: [{ id: "1580587771525-78b9dba3b914", width: 1920, height: 1080, alt: "The Annex" }],
    },
    {
      sectionSlug: "annex-about",
      images: [
        { id: "1522771739844-6a9f6d5f14af", width: 1200, height: 800, alt: "Annex living area" },
        { id: "1505693416361-c8b52e3f7af8", width: 800, height: 1067, alt: "Annex bedroom" },
        { id: "1556909114-f6e7ad7d3136", width: 1200, height: 800, alt: "Annex kitchen" },
        { id: "1600585154340-be6161a56a0c", width: 1200, height: 800, alt: "Annex exterior" },
      ],
    },
    {
      sectionSlug: "annex-location",
      images: [
        { id: "1501854140801-50d01698950b", width: 1200, height: 800, alt: "Aerial countryside" },
        { id: "1469854523086-cc02fe5d8800", width: 1200, height: 800, alt: "Rural road" },
      ],
    },
    {
      sectionSlug: "bnb-hero",
      images: [{ id: "1551882547-ff40c63fe2e2", width: 1920, height: 1080, alt: "The B&B" }],
    },
    {
      sectionSlug: "bnb-about",
      images: [
        { id: "1611892440504-42a792e24d32", width: 1200, height: 800, alt: "B&B room" },
        { id: "1520250497591-112f2f40a3f4", width: 800, height: 1067, alt: "B&B guest room" },
      ],
    },
    // Cottage rooms
    {
      sectionSlug: "cottage-master-bedroom",
      images: [
        { id: "1540518614846-7eded433c457", width: 1200, height: 800, alt: "Master bedroom" },
        { id: "1505693314120-0d443867891c", width: 800, height: 1067, alt: "Bedroom detail" },
        { id: "1616594039964-ae9021a400a0", width: 1200, height: 800, alt: "Bedroom view" },
      ],
    },
    {
      sectionSlug: "cottage-bathroom",
      images: [
        { id: "1552321554-5fefe8c9ef14", width: 1200, height: 800, alt: "Bathroom" },
        { id: "1584622650111-993a426fbf0a", width: 800, height: 1067, alt: "Bath" },
        { id: "1600566753190-17f0baa2a6c3", width: 1200, height: 800, alt: "Bathroom detail" },
      ],
    },
    {
      sectionSlug: "cottage-kitchen",
      images: [
        { id: "1556909172-54557c7e4fb7", width: 1200, height: 800, alt: "Kitchen" },
        { id: "1565538810643-b5bdb714032a", width: 800, height: 600, alt: "Kitchen worktop" },
        { id: "1600585152220-90363fe7e115", width: 1200, height: 800, alt: "Kitchen island" },
      ],
    },
    // Annex rooms — same photos, different dimensions to keep publicId unique
    {
      sectionSlug: "annex-master-bedroom",
      images: [
        { id: "1540518614846-7eded433c457", width: 1100, height: 734, alt: "Master bedroom" },
        { id: "1505693314120-0d443867891c", width: 750, height: 1000, alt: "Bedroom detail" },
        { id: "1616594039964-ae9021a400a0", width: 1100, height: 734, alt: "Bedroom view" },
      ],
    },
    {
      sectionSlug: "annex-bathroom",
      images: [
        { id: "1552321554-5fefe8c9ef14", width: 1100, height: 734, alt: "Bathroom" },
        { id: "1584622650111-993a426fbf0a", width: 750, height: 1000, alt: "Bath" },
        { id: "1600566753190-17f0baa2a6c3", width: 1100, height: 734, alt: "Bathroom detail" },
      ],
    },
    {
      sectionSlug: "annex-kitchen",
      images: [
        { id: "1556909172-54557c7e4fb7", width: 1100, height: 734, alt: "Kitchen" },
        { id: "1565538810643-b5bdb714032a", width: 750, height: 560, alt: "Kitchen worktop" },
        { id: "1600585152220-90363fe7e115", width: 1100, height: 734, alt: "Kitchen island" },
      ],
    },
  ];

  // Clear previously seeded placeholders before re-inserting
  for (const { sectionSlug } of placeholderImages) {
    const section = await prisma.section.findUnique({ where: { slug: sectionSlug } });
    if (!section) continue;
    await prisma.image.deleteMany({
      where: { sectionId: section.id, publicId: { startsWith: "https://" } },
    });
  }

  for (const { sectionSlug, images } of placeholderImages) {
    const section = await prisma.section.findUnique({ where: { slug: sectionSlug } });
    if (!section) continue;
    for (let i = 0; i < images.length; i++) {
      const { id, width, height, alt } = images[i];
      const url = unsplash(id, width, height);
      await prisma.image.create({
        data: { publicId: url, url, alt, width, height, resourceType: "image", order: i, sectionId: section.id },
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
