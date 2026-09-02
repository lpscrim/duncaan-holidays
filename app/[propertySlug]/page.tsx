import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPropertyBySlug, getPropertyRooms, getSiteConfig } from "@/lib/data";
import Hero from "@/app/_components/Home/Hero";
import About from "@/app/_components/Home/About";
import BnbRoomList from "@/_components/Property/BnbRoomList";

interface Props {
  params: Promise<{ propertySlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { propertySlug } = await params;
  const [property, config] = await Promise.all([
    getPropertyBySlug(propertySlug),
    getSiteConfig(),
  ]);
  if (!property) return {};
  const siteName = config.site_name || "Dun Caan Holidays";
  return {
    title: `${property.name} | ${siteName}`,
    description: config.meta_description || `Book ${property.name} on the Isle of Skye.`,
    alternates: { canonical: `/${propertySlug}` },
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

  // BnB group: show room listing instead of booking CTA
  if (property.type === "group") {
    const rooms = await getPropertyRooms(property.id);
    return (
      <div className="flex w-lvw font-sans">
        <main id="main-content" className="flex min-h-lvh w-full flex-col items-center justify-between px-4 lg:px-16">
          <Hero propertySlug={propertySlug} propertyName={property.name} tagline={tagline} />
          <About
            propertySlug={propertySlug}
            propertyName={property.name}
            latitude={property.latitude}
            longitude={property.longitude}
            reviewsWidgetId={property.reviewsWidgetId}
          />
          <BnbRoomList rooms={rooms} contactPhone={config.contact_phone} />
        </main>
      </div>
    );
  }

  return (
    <div className="flex w-lvw font-sans">
      <main id="main-content" className="flex min-h-lvh w-full flex-col items-center justify-between px-4 lg:px-16">
        <Hero propertySlug={propertySlug} propertyName={property.name} tagline={tagline} />
        <About
          propertySlug={propertySlug}
          propertyName={property.name}
          latitude={property.latitude}
          longitude={property.longitude}
          reviewsWidgetId={property.reviewsWidgetId}
        />
      </main>
    </div>
  );
}
