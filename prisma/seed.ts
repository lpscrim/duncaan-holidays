import { config as dotenvConfig } from "dotenv";
dotenvConfig({ path: ".env.local" });
dotenvConfig({ path: ".env" });

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const adapter = new PrismaPg({ connectionString });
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
    { key: "site_name", value: "Dun Caan Holidays" },
    { key: "site_tagline", value: "Isle of Skye, Scotland" },
    { key: "contact_email", value: "" },
    { key: "contact_phone", value: "" },
    { key: "meta_description", value: "Rental properties on the Isle of Skye." },
  ];
  for (const cfg of siteConfigs) {
    await prisma.siteConfig.upsert({
      where: { key: cfg.key },
      update: { value: cfg.value },
      create: cfg,
    });
  }
  console.log("  Site config seeded");

  // ── Properties ──────────────────────────────────────────────────────────────
  // Cottage
  const cottage = await prisma.property.upsert({
    where: { slug: "cottage" },
    update: {
      name: "Park House",
      type: "property",
      isActive: true,
      nightlyRate: 15000,
      minNights: 2,
      order: 0,
    },
    create: {
      slug: "cottage",
      name: "Park House",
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
    update: { name: "The Rest" },
    create: {
      slug: "annex",
      name: "The Rest",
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
    update: { name: "Duncaan" },
    create: {
      slug: "bnb",
      name: "Duncaan",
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
      const name = `${prop.charAt(0).toUpperCase() + prop.slice(1)} – ${room.name}`;
      // Rooms appear after hero/about/location in the page flow, so offset their order.
      const order = 3 + room.order;
      await prisma.section.upsert({
        where: { slug },
        update: { name, order },
        create: {
          slug,
          name,
          title: room.title,
          subtitle: room.subtitle,
          description: room.description,
          isVisible: true,
          order,
        },
      });
    }
  }
  console.log("  Sections seeded");

  const remotePhoto = (url: string, width: number, height: number, alt: string) => ({
    url,
    width,
    height,
    alt,
  });

  const sharedRestImages = [
    remotePhoto("https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=80", 1600, 1000, "Shared rest exterior"),
    remotePhoto("https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80", 1200, 800, "Shared rest living area"),
    remotePhoto("https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80", 1200, 800, "Shared rest kitchen"),
    remotePhoto("https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80", 1200, 800, "Shared rest exterior detail"),
    remotePhoto("https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80", 1200, 800, "Shared rest countryside"),
    remotePhoto("https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80", 1200, 800, "Shared rest nearby views"),
  ];

  const placeholderImages: {
    sectionSlug: string;
    images: { url: string; width: number; height: number; alt: string }[];
  }[] = [
    { sectionSlug: "cottage-hero", images: [sharedRestImages[0]] },
    { sectionSlug: "cottage-about", images: sharedRestImages.slice(0, 6) },
    { sectionSlug: "cottage-location", images: sharedRestImages.slice(4, 6) },
    { sectionSlug: "annex-hero", images: [sharedRestImages[0]] },
    { sectionSlug: "annex-about", images: sharedRestImages.slice(0, 6) },
    { sectionSlug: "annex-location", images: sharedRestImages.slice(4, 6) },
    { sectionSlug: "bnb-hero", images: [sharedRestImages[0]] },
    { sectionSlug: "bnb-about", images: sharedRestImages.slice(1, 3) },
    { sectionSlug: "cottage-master-bedroom", images: sharedRestImages.slice(1, 4) },
    { sectionSlug: "cottage-bathroom", images: sharedRestImages.slice(1, 4) },
    { sectionSlug: "cottage-kitchen", images: sharedRestImages.slice(1, 4) },
    { sectionSlug: "annex-master-bedroom", images: sharedRestImages.slice(1, 4) },
    { sectionSlug: "annex-bathroom", images: sharedRestImages.slice(1, 4) },
    { sectionSlug: "annex-kitchen", images: sharedRestImages.slice(1, 4) },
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
      const { url, width, height, alt } = images[i];
      const publicId = `${url}${url.includes("?") ? "&" : "?"}seed=${sectionSlug}-${i}`;
      await prisma.image.create({
        data: { publicId, url, alt, width, height, resourceType: "image", order: i, sectionId: section.id },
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
