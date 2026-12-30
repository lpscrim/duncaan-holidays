import { config as dotenvConfig } from "dotenv";
dotenvConfig({ path: ".env.local" });
dotenvConfig({ path: ".env" });

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { DEFAULT_FEATURE_GROUPS_BY_PROPERTY } from "../lib/defaultFeatureGroups";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword || adminPassword.length < 12) {
    throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (at least 12 characters) before seeding.");
  }

  console.log("Seeding database…");

  // Remove legacy content before reseeding to avoid stale cottage/annex records lingering.
  await prisma.image.deleteMany({
    where: {
      section: {
        is: {
          slug: { startsWith: "cottage-" },
        },
      },
    },
  });
  await prisma.image.deleteMany({
    where: {
      section: {
        is: {
          slug: { startsWith: "annex-" },
        },
      },
    },
  });
  await prisma.section.deleteMany({ where: { slug: { startsWith: "cottage-" } } });
  await prisma.section.deleteMany({ where: { slug: { startsWith: "annex-" } } });
  await prisma.property.deleteMany({ where: { slug: { in: ["cottage", "annex"] } } });

  // ── Admin user ──────────────────────────────────────────────────────────────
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
  // Park House
  const parkHouse = await prisma.property.upsert({
    where: { slug: "park-house" },
    update: {
      name: "Park House",
      type: "property",
      isActive: true,
      latitude: 57.28014686143157,
      longitude: -6.010487443914354,
      nightlyRate: 15000,
      minNights: 1,
      order: 0,
    },
    create: {
      slug: "park-house",
      name: "Park House",
      type: "property",
      isActive: true,
      latitude: 57.28014686143157,
      longitude: -6.010487443914354,
      nightlyRate: 15000, // £150/night default
      minNights: 1,
      order: 0,
    },
  });
  console.log(`  Property: ${parkHouse.name}`);

  // The Rest
  const theRest = await prisma.property.upsert({
    where: { slug: "the-rest" },
    update: { name: "The Rest", latitude: 57.313024448941064, longitude: -6.0993539066523 },
    create: {
      slug: "the-rest",
      name: "The Rest",
      type: "property",
      isActive: true,
      latitude: 57.313024448941064,
      longitude: -6.0993539066523,
      nightlyRate: 10000, // £100/night default
      minNights: 1,
      order: 1,
    },
  });
  console.log(`  Property: ${theRest.name}`);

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
  const propertySlugs = ["park-house", "the-rest", "bnb"];
  const sectionTypes = ["hero", "about", "location", "host", "gallery"];

  for (const prop of propertySlugs) {
    const displayName = prop === "the-rest" ? "The Rest" : prop === "park-house" ? "Park House" : "Duncaan";
    for (let i = 0; i < sectionTypes.length; i++) {
      const type = sectionTypes[i];
      const slug = `${prop}-${type}`;
      const existingSection = await prisma.section.findUnique({ where: { slug } });
      if (!existingSection) {
        const title = type === "host" ? "About Fiona" : `${displayName} – ${type.charAt(0).toUpperCase() + type.slice(1)}`;
        const description = type === "host"
          ? "Hi. Myself and husband Richard moved permanently to Skye after selling our business in York. We are very sociable, well travelled and love the outdoor life. We cycle and kayak together and do yoga and Richard loves to make home brew and cook. We are both vegan and enjoy the garden, and our dog Morris the lurcher."
          : "";
        const defaultFeatureGroups = DEFAULT_FEATURE_GROUPS_BY_PROPERTY[prop] ?? [];

        await prisma.section.create({
          data: {
            slug,
            name: title,
            title,
            description,
            isVisible: true,
            order: i,
            metadata: type === "about"
              ? JSON.stringify({
                  stats: [],
                  features: [],
                  featureGroups: defaultFeatureGroups,
                })
              : type === "host"
                ? JSON.stringify({
                    facts: [
                      "Lives in Sconser, Isle of Skye",
                      "Pets: Morris our lovely lurcher dog.",
                      "Hosting for 10 years",
                    ],
                  })
                : "{}",
          },
        });
      }
    }
  }

  // ── Room sections for Park House & The Rest ─────────────────────────────────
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
  for (const prop of ["park-house", "the-rest"]) {
    const displayName = prop === "the-rest" ? "The Rest" : "Park House";
    for (const room of roomDefs) {
      const slug = `${prop}-${room.key}`;
      const name = `${displayName} – ${room.name}`;
      // Rooms appear after hero/about/location/host/gallery in the page flow, so offset their order.
      const order = 5 + room.order;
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

  // ── Placeholder images (dev-only, real photos from the Airbnb listing) ─────
  // Photos pulled from https://www.airbnb.co.uk/rooms/49795691 ("The Rest").
  // Replace with real uploads via admin as each property's own photos are ready.
  // Airbnb's image CDN only serves a fixed set of im_w presets (multiples of
  // 240) — any other width 404s — so we snap to the nearest valid preset.
  let airbnbUniqueCounter = 0;
  function airbnb(path: string, w: number) {
    const snapped = Math.max(240, Math.round(w / 240) * 240);
    airbnbUniqueCounter++;
    return `https://a0.muscache.com/im/pictures/${path}?im_w=${snapped}&v=${airbnbUniqueCounter}`;
  }

  const placeholderImages: {
    sectionSlug: string;
    images: { path: string; width: number; height: number; alt: string }[];
  }[] = [
    {
      sectionSlug: "park-house-hero",
      images: [{ path: "miso/Hosting-49795691/original/5e2bd51e-530f-4ed2-9f50-00348920c549.jpeg", width: 1920, height: 1080, alt: "Park House" }],
    },
    {
      sectionSlug: "park-house-about",
      images: [
        { path: "miso/Hosting-49795691/original/90be4ce1-7567-49f0-b6ae-0036af0e0e67.jpeg", width: 1200, height: 800, alt: "Park House living room" },
        { path: "hosting/Hosting-49795691/original/0fdb8f87-372d-4887-85df-77572e1ca3bc.jpeg", width: 800, height: 1067, alt: "Park House bedroom" },
        { path: "miso/Hosting-49795691/original/fe464e52-353f-4b20-b7f1-7c82346bfcab.jpeg", width: 1200, height: 800, alt: "Park House kitchen" },
        { path: "miso/Hosting-49795691/original/f3efc3cc-9617-4d61-84b9-2b2d839019ee.jpeg", width: 1200, height: 800, alt: "Park House exterior" },
        { path: "miso/Hosting-49795691/original/1ca50efd-1218-4505-8126-546c0a1f45de.jpeg", width: 1200, height: 800, alt: "Park House dining area" },
        { path: "miso/Hosting-49795691/original/927ef3e3-7eca-4cd8-88b5-eb76e5b852a8.jpeg", width: 800, height: 1067, alt: "Park House snug" },
      ],
    },
    {
      sectionSlug: "park-house-location",
      images: [
        { path: "miso/Hosting-49795691/original/1ca50efd-1218-4505-8126-546c0a1f45de.jpeg", width: 1200, height: 800, alt: "Scenic landscape" },
        { path: "miso/Hosting-49795691/original/927ef3e3-7eca-4cd8-88b5-eb76e5b852a8.jpeg", width: 1200, height: 800, alt: "Rolling countryside" },
        { path: "hosting/Hosting-49795691/original/58fb3993-470c-4f42-b8b9-be87f58465e1.jpeg", width: 1200, height: 800, alt: "Nearby views" },
      ],
    },
    {
      sectionSlug: "park-house-host",
      images: [{ path: "miso/Hosting-49795691/original/8750aefc-7d5e-4bf1-a5de-50f80ca629aa.jpeg", width: 900, height: 1200, alt: "Fiona and Richard" }],
    },
    {
      sectionSlug: "the-rest-hero",
      images: [{ path: "miso/Hosting-49795691/original/d06b6074-a512-4754-afae-c71d31916532.jpeg", width: 1920, height: 1080, alt: "The Rest" }],
    },
    {
      sectionSlug: "the-rest-about",
      images: [
        { path: "miso/Hosting-49795691/original/f794a4b2-92b9-437c-8200-2123219601a3.jpeg", width: 1200, height: 800, alt: "The Rest living area" },
        { path: "miso/Hosting-49795691/original/b4d993c8-beeb-460f-9727-902243c41d7c.jpeg", width: 800, height: 1067, alt: "The Rest bedroom" },
        { path: "miso/Hosting-49795691/original/6b4b918f-71bf-4289-b085-486a0c53648f.jpeg", width: 1200, height: 800, alt: "The Rest kitchen" },
        { path: "miso/Hosting-49795691/original/eeadaf65-d841-4574-ba84-084412120a38.jpeg", width: 1200, height: 800, alt: "The Rest exterior" },
        { path: "miso/Hosting-49795691/original/c1bf02b5-0a2b-48f5-81f2-9c83bcb22af2.jpeg", width: 1200, height: 800, alt: "The Rest dining area" },
        { path: "miso/Hosting-49795691/original/24093840-bde6-4dd6-88e6-a03838e403ab.jpeg", width: 800, height: 1067, alt: "The Rest snug" },
      ],
    },
    {
      sectionSlug: "the-rest-location",
      images: [
        { path: "miso/Hosting-49795691/original/c1bf02b5-0a2b-48f5-81f2-9c83bcb22af2.jpeg", width: 1200, height: 800, alt: "Aerial countryside" },
        { path: "miso/Hosting-49795691/original/24093840-bde6-4dd6-88e6-a03838e403ab.jpeg", width: 1200, height: 800, alt: "Rural road" },
        { path: "hosting/Hosting-49795691/original/251b4106-022f-4e7a-930b-1c6cb482e5df.jpeg", width: 1200, height: 800, alt: "Nearby views" },
      ],
    },
    {
      sectionSlug: "the-rest-host",
      images: [{ path: "miso/Hosting-49795691/original/8750aefc-7d5e-4bf1-a5de-50f80ca629aa.jpeg", width: 900, height: 1200, alt: "Fiona and Richard" }],
    },
    {
      sectionSlug: "bnb-hero",
      images: [{ path: "miso/Hosting-49795691/original/b4ef2b44-77ac-49e5-a434-17e73485e635.jpeg", width: 1920, height: 1080, alt: "The B&B" }],
    },
    {
      sectionSlug: "bnb-about",
      images: [
        { path: "miso/Hosting-49795691/original/8750aefc-7d5e-4bf1-a5de-50f80ca629aa.jpeg", width: 1200, height: 800, alt: "B&B room" },
        { path: "miso/Hosting-49795691/original/67f76a5d-4c82-4d56-85a7-bea5410c2437.jpeg", width: 800, height: 1067, alt: "B&B guest room" },
      ],
    },
    // Park House rooms
    {
      sectionSlug: "park-house-master-bedroom",
      images: [
        { path: "miso/Hosting-49795691/original/55fa23c4-340b-4397-8a18-4de75bdc7838.jpeg", width: 1200, height: 800, alt: "Master bedroom" },
        { path: "miso/Hosting-49795691/original/963bdbfb-bf1e-4a0b-a7f5-6dd086cacea2.jpeg", width: 800, height: 1067, alt: "Bedroom detail" },
        { path: "miso/Hosting-49795691/original/1a429eb3-e07a-4dbb-a049-35fc1c7feefa.jpeg", width: 1200, height: 800, alt: "Bedroom view" },
      ],
    },
    {
      sectionSlug: "park-house-bathroom",
      images: [
        { path: "hosting/Hosting-49795691/original/58fb3993-470c-4f42-b8b9-be87f58465e1.jpeg", width: 1200, height: 800, alt: "Bathroom" },
        { path: "hosting/Hosting-49795691/original/251b4106-022f-4e7a-930b-1c6cb482e5df.jpeg", width: 800, height: 1067, alt: "Bath" },
        { path: "hosting/Hosting-49795691/original/3ba5963d-f3ca-454b-a203-77d62fb469a3.jpeg", width: 1200, height: 800, alt: "Bathroom detail" },
      ],
    },
    {
      sectionSlug: "park-house-kitchen",
      images: [
        { path: "miso/Hosting-49795691/original/5e2bd51e-530f-4ed2-9f50-00348920c549.jpeg", width: 1200, height: 800, alt: "Kitchen" },
        { path: "miso/Hosting-49795691/original/90be4ce1-7567-49f0-b6ae-0036af0e0e67.jpeg", width: 800, height: 600, alt: "Kitchen worktop" },
        { path: "hosting/Hosting-49795691/original/0fdb8f87-372d-4887-85df-77572e1ca3bc.jpeg", width: 1200, height: 800, alt: "Kitchen island" },
      ],
    },
    // The Rest rooms — same photos, different dimensions to keep publicId unique
    {
      sectionSlug: "the-rest-master-bedroom",
      images: [
        { path: "miso/Hosting-49795691/original/fe464e52-353f-4b20-b7f1-7c82346bfcab.jpeg", width: 1100, height: 734, alt: "Master bedroom" },
        { path: "miso/Hosting-49795691/original/f3efc3cc-9617-4d61-84b9-2b2d839019ee.jpeg", width: 750, height: 1000, alt: "Bedroom detail" },
        { path: "miso/Hosting-49795691/original/1ca50efd-1218-4505-8126-546c0a1f45de.jpeg", width: 1100, height: 734, alt: "Bedroom view" },
      ],
    },
    {
      sectionSlug: "the-rest-bathroom",
      images: [
        { path: "miso/Hosting-49795691/original/927ef3e3-7eca-4cd8-88b5-eb76e5b852a8.jpeg", width: 1100, height: 734, alt: "Bathroom" },
        { path: "miso/Hosting-49795691/original/d06b6074-a512-4754-afae-c71d31916532.jpeg", width: 750, height: 1000, alt: "Bath" },
        { path: "miso/Hosting-49795691/original/f794a4b2-92b9-437c-8200-2123219601a3.jpeg", width: 1100, height: 734, alt: "Bathroom detail" },
      ],
    },
    {
      sectionSlug: "the-rest-kitchen",
      images: [
        { path: "miso/Hosting-49795691/original/b4d993c8-beeb-460f-9727-902243c41d7c.jpeg", width: 1100, height: 734, alt: "Kitchen" },
        { path: "miso/Hosting-49795691/original/6b4b918f-71bf-4289-b085-486a0c53648f.jpeg", width: 750, height: 560, alt: "Kitchen worktop" },
        { path: "miso/Hosting-49795691/original/eeadaf65-d841-4574-ba84-084412120a38.jpeg", width: 1100, height: 734, alt: "Kitchen island" },
      ],
    },
  ];

  // Clear previously seeded placeholders before re-inserting
  for (const { sectionSlug } of placeholderImages) {
    const section = await prisma.section.findUnique({ where: { slug: sectionSlug } });
    if (!section) continue;
    await prisma.image.deleteMany({
      where: { sectionId: section.id },
    });
  }

  for (const { sectionSlug, images } of placeholderImages) {
    const section = await prisma.section.findUnique({ where: { slug: sectionSlug } });
    if (!section) continue;
    for (let i = 0; i < images.length; i++) {
      const { path, width, height, alt } = images[i];
      const url = airbnb(path, width);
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
