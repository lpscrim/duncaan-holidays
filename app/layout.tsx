import type { Metadata } from "next";
import "./globals.css";
import Header from "./_components/Layout/Header";
import Footer from "./_components/Layout/Footer";
import LenisScroll from "./_components/Animations/LenisScroll";
import { headers } from "next/headers";
import { getSiteUrl } from "./lib/siteUrl";
import { getContactEmail } from "@/lib/contact";
import { getSiteConfig, getActiveProperties } from "@/lib/data";
import { getSeasonPricing, type SeasonPricing } from "@/lib/seasonPricing";
import { Analytics } from "@vercel/analytics/next";

type ActiveProperty = Awaited<ReturnType<typeof getActiveProperties>>[number];

export const DEFAULT_IMAGE_PATH = "/Dch.webp";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const siteName = config.site_name || "Dun Caan Holidays";
  const description =
    config.meta_description ||
    config.site_tagline ||
    "Holiday cottages and self-catering accommodation on the Isle of Skye, Scotland.";

  return {
    title: {
      default: `${siteName} | Isle of Skye Holiday Accommodation`,
      template: `%s | ${siteName}`,
    },
    description,
    keywords: [
      "Isle of Skye accommodation",
      "Isle of Skye holiday cottages",
      "Isle of Skye self catering",
      "places to stay Isle of Skye",
      "Skye holiday rental",
      siteName,
    ],
    metadataBase: new URL(getSiteUrl()),
    alternates: { canonical: "/" },
    openGraph: {
      title: `${siteName} | Isle of Skye Holiday Accommodation`,
      description,
      url: "/",
      siteName,
      locale: "en_GB",
      type: "website",
      images: [{ url: DEFAULT_IMAGE_PATH, alt: siteName }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${siteName} | Isle of Skye Holiday Accommodation`,
      description,
      images: [DEFAULT_IMAGE_PATH],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = (await headers()).get("x-pathname") ?? "";
  const isAdminRoute = pathname.startsWith("/admin");
  const [config, properties]: [Record<string, string>, ActiveProperty[]] = await Promise.all([
    getSiteConfig(),
    getActiveProperties(),
  ]);

  const propertyLinks: Array<{
    slug: string;
    name: string;
    minNights: number;
    seasonPricing?: SeasonPricing;
  }> = properties.map(
    (p: ActiveProperty) => ({
      slug: p.slug,
      name: p.name,
      minNights: p.minNights ?? 1,
      seasonPricing: getSeasonPricing(config, p.slug),
    }),
  );
  const siteName = config.site_name || "Dun Caan Holidays";
  const siteUrl = getSiteUrl();

  // Site-wide structured data, boosts relevance for "Isle of Skye" searches.
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl,
    logo: `${siteUrl}${DEFAULT_IMAGE_PATH}`,
    image: `${siteUrl}${DEFAULT_IMAGE_PATH}`,
    description:
      config.meta_description || "Holiday cottages and self-catering accommodation on the Isle of Skye, Scotland.",
    areaServed: {
      "@type": "Place",
      name: "Isle of Skye, Scotland",
    },
    email: getContactEmail(config),
    ...(config.contact_phone && { telephone: config.contact_phone }),
  };

  return (
    <html
      lang="en"
      className="bg-foreground"
    >
      <body className="bg-foreground min-h-lvh overflow-x-hidden antialiased">
        {!isAdminRoute && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
          />
        )}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-500 focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-foreground focus:shadow-lg"
        >
          Skip to main content
        </a>
        {!isAdminRoute && <LenisScroll />}
          <Header
            siteName={config.site_name}
            contactPhone={config.contact_phone}
            properties={propertyLinks}
          />
        {children}
        <Footer
          siteName={config.site_name}
          contactEmail={getContactEmail(config)}
          contactPhone={config.contact_phone}
          properties={propertyLinks}
        />
        <Analytics />
      </body>
    </html>
  );
}

