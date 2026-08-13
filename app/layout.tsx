import type { Metadata } from "next";
import "./globals.css";
import Header from "./_components/Layout/Header";
import Footer from "./_components/Layout/Footer";
import LenisScroll from "./_components/Animations/LenisScroll";
import { headers } from "next/headers";
import { getSiteUrl } from "./lib/siteUrl";
import { getSiteConfig, getActiveProperties } from "@/lib/data";

type ActiveProperty = Awaited<ReturnType<typeof getActiveProperties>>[number];

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const siteName = config.site_name || "Your Property Name";
  const description =
    config.meta_description ||
    config.site_tagline ||
    "A beautiful holiday rental property.";

  return {
    title: siteName,
    description,
    metadataBase: new URL(getSiteUrl()),
    alternates: { canonical: "/" },
    openGraph: {
      title: siteName,
      description,
      url: "/",
      siteName,
      locale: "en_GB",
      type: "website",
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

  const propertyLinks: Array<{ slug: string; name: string }> = properties.map(
    (p: ActiveProperty) => ({ slug: p.slug, name: p.name }),
  );

  return (
    <html
      lang="en"
      className="bg-foreground"
    >
      <body className="bg-foreground min-h-lvh overflow-x-hidden antialiased">
        {!isAdminRoute && <LenisScroll />}
          <Header
            siteName={config.site_name}
            contactPhone={config.contact_phone}
            properties={propertyLinks}
          />
        {children}
        <Footer
          siteName={config.site_name}
          contactEmail={config.contact_email}
          contactPhone={config.contact_phone}
          properties={propertyLinks}
        />
      </body>
    </html>
  );
}

