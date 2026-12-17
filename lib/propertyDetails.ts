interface PropertyDetails {
  locality: string;
  sleeps: number;
  bedrooms: number;
  /** Where it is, as shown on the homepage card. */
  area: string;
  /** Shown under the page title in search results. */
  description: string;
}

/** Facts about each property used on the homepage and for search engines. */
const PROPERTY_DETAILS: Record<string, PropertyDetails> = {
  "park-house": {
    locality: "Dunan",
    sleeps: 6,
    bedrooms: 3,
    area: "Dunan, near Broadford",
    description:
      "Self-catering cottage in Dunan, Isle of Skye. Sleeps 6 in 3 bedrooms, with sea and mountain views and a log fire, 5 miles from Broadford.",
  },
  "the-rest": {
    locality: "Sconser",
    sleeps: 2,
    bedrooms: 1,
    area: "Sconser, central Skye",
    description:
      "Cosy self-catering annexe for two in Sconser, Isle of Skye, with sea views to Raasay. Five minutes' walk from the Raasay ferry.",
  },
};

export const getPropertyDetails = (slug: string): PropertyDetails | undefined =>
  Object.hasOwn(PROPERTY_DETAILS, slug) ? PROPERTY_DETAILS[slug] : undefined;

export function buildPostalAddress(slug: string) {
  const locality = getPropertyDetails(slug)?.locality;
  return {
    "@type": "PostalAddress",
    ...(locality && { addressLocality: locality }),
    addressRegion: "Isle of Skye",
    addressCountry: "GB",
  };
}
