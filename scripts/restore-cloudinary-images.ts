import { config as dotenvConfig } from "dotenv";
dotenvConfig({ path: ".env.local" });
dotenvConfig({ path: ".env" });

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { v2 as cloudinary } from "cloudinary";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not configured.");

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const sectionSlugs = [
  "park-house-hero",
  "park-house-about",
  "park-house-location",
  "park-house-host",
  "the-rest-hero",
  "the-rest-about",
  "the-rest-location",
  "the-rest-host",
  "bnb-hero",
  "bnb-about",
  "park-house-master-bedroom",
  "park-house-bathroom",
  "park-house-kitchen",
  "the-rest-master-bedroom",
  "the-rest-bathroom",
  "the-rest-kitchen",
];

async function main() {
  for (const slug of sectionSlugs) {
    const section = await prisma.section.findUnique({ where: { slug } });
    if (!section) {
      console.log(`Skip ${slug} — section not found`);
      continue;
    }

    const folder = `bnb/${slug}`;
    const result = await cloudinary.api.resources({
      type: "upload",
      prefix: `${folder}/`,
      max_results: 100,
    });

    if (result.resources.length === 0) {
      console.log(`Skip ${slug} — no Cloudinary uploads found`);
      continue;
    }

    // Oldest upload first so gallery order matches original upload order.
    const sorted = [...result.resources].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    // Remove the placeholder Airbnb images the seed script inserted for this section.
    await prisma.image.deleteMany({ where: { sectionId: section.id } });

    for (let i = 0; i < sorted.length; i++) {
      const res = sorted[i];
      await prisma.image.create({
        data: {
          publicId: res.public_id,
          url: res.secure_url,
          alt: "",
          width: res.width,
          height: res.height,
          resourceType: res.resource_type ?? "image",
          order: i,
          sectionId: section.id,
        },
      });
    }

    console.log(`Restored ${sorted.length} image(s) for ${slug}`);
  }

  console.log("Done ✓");
}

main().finally(() => prisma.$disconnect());
