import type { MetadataRoute } from "next";

import { getActiveProperties } from "@/lib/data";
import { bookingEnabled } from "@/lib/features";
import { getSiteUrl } from "./lib/siteUrl";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const properties = await getActiveProperties();

  const items: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  for (const property of properties) {
    items.push({
      url: `${baseUrl}/${property.slug}`,
      lastModified: property.updatedAt ?? new Date(),
      changeFrequency: "weekly",
      priority: 0.9,
    });

    if (property.type === "group") {
      items.push({
        url: `${baseUrl}/${property.slug}/rooms`,
        lastModified: property.updatedAt ?? new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    } else if (bookingEnabled) {
      items.push({
        url: `${baseUrl}/${property.slug}/book`,
        lastModified: property.updatedAt ?? new Date(),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  return items;
}