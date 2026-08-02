import type { Metadata } from "next";
import { Karla, Jost, Plus_Jakarta_Sans, Lora } from "next/font/google";
import "./globals.css";
import Header from "./_components/Layout/Header";
import Footer from "./_components/Layout/Footer";
import LenisScroll from "./_components/Animations/LenisScroll";
import { headers } from "next/headers";
import { getSiteUrl } from "./lib/siteUrl";
import { getSiteConfig, getActiveProperties } from "@/lib/data";



const karla = Karla({ subsets: ["latin"], variable: "--font-karla" });
const jost = Jost({ subsets: ["latin"], variable: "--font-jost" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });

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
  const [config, properties] = await Promise.all([
    getSiteConfig(),
    getActiveProperties(),
  ]);

  return (
    <html
      lang="en"
      className={`bg-foreground ${karla.variable} ${jost.variable} ${jakarta.variable} ${lora.variable}`}
    >
      <body className="bg-foreground min-h-lvh overflow-x-hidden antialiased">
        {!isAdminRoute && <LenisScroll />}
          <Header
            siteName={config.site_name}
            contactPhone={config.contact_phone}
            properties={properties.map((p) => ({ slug: p.slug, name: p.name }))}
          />
        {children}
        <Footer
          siteName={config.site_name}
          contactEmail={config.contact_email}
          contactPhone={config.contact_phone}
          properties={properties.map((p) => ({ slug: p.slug, name: p.name }))}
        />
      </body>
    </html>
  );
}

