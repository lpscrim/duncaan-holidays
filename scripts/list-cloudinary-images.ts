import { config as dotenvConfig } from "dotenv";
dotenvConfig({ path: ".env.local" });
dotenvConfig({ path: ".env" });

import { v2 as cloudinary } from "cloudinary";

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
    const folder = `bnb/${slug}`;
    try {
      const result = await cloudinary.api.resources({
        type: "upload",
        prefix: `${folder}/`,
        max_results: 100,
      });

      console.log(`\n=== ${folder} (${result.resources.length}) ===`);
      for (const res of result.resources) {
        console.log(
          JSON.stringify({
            public_id: res.public_id,
            format: res.format,
            width: res.width,
            height: res.height,
            created_at: res.created_at,
            secure_url: res.secure_url,
          })
        );
      }
    } catch (err) {
      console.log(`\n=== ${folder} — ERROR ===`);
      console.log(err instanceof Error ? err.message : err);
    }
  }
}

main();
