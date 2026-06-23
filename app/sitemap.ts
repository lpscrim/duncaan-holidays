import type { MetadataRoute } from "next";

import { getSiteUrl } from "./lib/siteUrl";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = getSiteUrl();
  const lastModified = new Date();

  return [
    {
      url: baseUrl,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${baseUrl}/rooms`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];
}