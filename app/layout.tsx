import type { Metadata } from "next";
import { Karla, Josefin_Sans } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import LenisScroll from "../components/Animations/LenisScroll";
import { headers } from "next/headers";
import { getSiteUrl } from "./lib/siteUrl";
import { getSiteConfig } from "@/lib/data";

const karla = Karla({
  variable: "--font-karla",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const josefinSans = Josefin_Sans({
  variable: "--font-josefin-sans",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

const jost = localFont({
  src: [
    { path: "../public/font/Jost/static/Jost-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/font/Jost/static/Jost-Medium.ttf", weight: "500", style: "normal" },
    { path: "../public/font/Jost/static/Jost-SemiBold.ttf", weight: "600", style: "normal" },
  ],
  variable: "--font-jost",
  display: "swap",
});

const simplifica = localFont({
  src: "../public/font/simplifica-webfont/SIMPLIFICA Typeface.woff",
  variable: "--font-simplifica",
  display: "swap",
});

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
  const config = await getSiteConfig();

  return (
    <html lang="en" className="bg-foreground">
      <body
        className={`bg-foreground min-h-lvh overflow-x-hidden ${josefinSans.variable} ${karla.variable} ${jost.variable} ${simplifica.variable} antialiased`}
      >
        {!isAdminRoute && <LenisScroll />}
        <Header
          siteName={config.site_name}
          siteTagline={config.site_tagline}
          contactPhone={config.contact_phone}
        />
        {children}
        <Footer
          siteName={config.site_name}
          contactEmail={config.contact_email}
          contactPhone={config.contact_phone}
        />
      </body>
    </html>
  );
}

