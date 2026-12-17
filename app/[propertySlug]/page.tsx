import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPropertyBySlug, getPropertyRooms, getSection, getSiteConfig } from "@/lib/data";
import Hero from "@/app/_components/Home/Hero";
import About from "@/app/_components/Home/About";
import Gallery from "@/app/_components/Home/Gallery";
import BnbRoomList from "@/_components/Property/BnbRoomList";
import { getSiteUrl } from "@/app/lib/siteUrl";
import { getPropertyDetails, buildPostalAddress } from "@/lib/propertyDetails";
import { formatPriceRange, getSeasonPricing } from "@/lib/seasonPricing";

interface Props {
  params: Promise<{ propertySlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { propertySlug } = await params;
  const [property, config, heroSection] = await Promise.all([
    getPropertyBySlug(propertySlug),
    getSiteConfig(),
    getSection(`${propertySlug}-hero`),
  ]);
  if (!property) return {};
  const siteName = config.site_name || "Dun Caan Holidays";
  const details = getPropertyDetails(propertySlug);
  const title = details
    ? `${property.name}, ${details.locality} | Isle of Skye Cottage | ${siteName}`
    : `${property.name} | Isle of Skye Holiday Cottage | ${siteName}`;
  const description =
    config[`${propertySlug}_meta_description`] ||
    details?.description ||
    `Book ${property.name}, a self-catering holiday cottage on the Isle of Skye, Scotland.`;
  const url = `${getSiteUrl()}/${propertySlug}`;

  const heroImage = heroSection?.images?.[0];
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const cloudinaryOgImage =
    heroImage && cloudName
      ? `https://res.cloudinary.com/${cloudName}/image/upload/f_auto,q_auto,w_1200,h_630,c_fill,g_auto/${heroImage.publicId}`
      : undefined;
  const ogImage = cloudinaryOgImage ?? `${getSiteUrl()}/Dch.webp`;

  return {
    title: { absolute: title }, // already includes the site name
    description,
    keywords: [
      "Isle of Skye accommodation",
      `${property.name} Isle of Skye`,
      "Isle of Skye holiday cottage",
      "Skye self catering",
    ],
    alternates: { canonical: `/${propertySlug}` },
    openGraph: {
      title,
      description,
      url,
      siteName,
      type: "website",
      images: [
        cloudinaryOgImage
          ? { url: cloudinaryOgImage, width: 1200, height: 630, alt: property.name }
          : { url: ogImage, alt: property.name },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}


export default async function PropertyPage({ params }: Props) {
  const { propertySlug } = await params;
  const [property, config] = await Promise.all([
    getPropertyBySlug(propertySlug),
    getSiteConfig(),
  ]);

  if (!property || !property.isActive) {
    notFound();
  }

  const tagline = config.site_tagline || undefined;

  const priceRange = formatPriceRange(getSeasonPricing(config, propertySlug));

  // Structured data ties this property to the Isle of Skye for local search relevance.
  const lodgingJsonLd = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: property.name,
    url: `${getSiteUrl()}/${propertySlug}`,
    address: buildPostalAddress(propertySlug),
    geo: {
      "@type": "GeoCoordinates",
      latitude: property.latitude,
      longitude: property.longitude,
    },
    ...(priceRange && { priceRange }),
  };

  // BnB group: show room listing instead of booking CTA
  if (property.type === "group") {
    const rooms = await getPropertyRooms(property.id);
    return (
      <div className="flex w-lvw font-sans">
        <main id="main-content" className="flex min-h-lvh w-full flex-col items-center justify-between px-4 lg:px-16">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(lodgingJsonLd) }}
          />
          <Hero propertySlug={propertySlug} propertyName={property.name} tagline={tagline} />
          <About
            propertySlug={propertySlug}
            propertyName={property.name}
            latitude={property.latitude}
            longitude={property.longitude}
            reviewsWidgetId={property.reviewsWidgetId}
            thingsToKnow={property.thingsToKnow}
            minNights={property.minNights ?? 1}
          />
          <BnbRoomList rooms={rooms} contactPhone={config.contact_phone} />
          <Gallery propertySlug={propertySlug} />
        </main>
      </div>
    );
  }

  return (
    <div className="flex w-lvw font-sans">
      <main id="main-content" className="flex min-h-lvh w-full flex-col items-center justify-between px-4 lg:px-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(lodgingJsonLd) }}
        />
        <Hero propertySlug={propertySlug} propertyName={property.name} tagline={tagline} />
        <About
          propertySlug={propertySlug}
          propertyName={property.name}
          latitude={property.latitude}
          longitude={property.longitude}
          reviewsWidgetId={property.reviewsWidgetId}
          thingsToKnow={property.thingsToKnow}
          minNights={property.minNights ?? 1}
        />
        <Gallery propertySlug={propertySlug} />
      </main>
    </div>
  );
}
