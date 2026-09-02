import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getPropertyBySlug, getSiteConfig } from "@/lib/data";
import { bookingEnabled } from "@/lib/features";
import BookingForm from "@/_components/Book/BookingForm";
import Link from "next/link";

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
    title: `Book ${property.name} | ${siteName}`,
  };
}

const roundToNearest10 = (p: number) => Math.round(p / 1000) * 1000;

export default async function PropertyBookPage({ params }: Props) {
  const { propertySlug } = await params;

  if (!bookingEnabled) {
    redirect(`/${propertySlug}`);
  }

  const [property, config] = await Promise.all([
    getPropertyBySlug(propertySlug),
    getSiteConfig(),
  ]);

  if (!property || !property.isActive || property.type === "group") {
    notFound();
  }

  // Check parent group is active (e.g. BnB rooms)
  if (property.parentId) {
    const { prisma } = await import("@/lib/prisma");
    const parent = await prisma.property.findUnique({ where: { id: property.parentId } });
    if (parent && !parent.isActive) notFound();
  }

  const nightlyRatePence =
    property.nightlyRate > 0
      ? property.nightlyRate
      : Math.round(parseFloat(config.nightly_rate ?? "100") * 100);

  const nightlyRate = roundToNearest10(nightlyRatePence) / 100;
  const minNights = property.minNights ?? 1;

  return (
    <main id="main-content" className="min-h-screen bg-[--color-accent]/30 py-32 px-4">
      <div className="max-w-4xl mx-auto">
        <Link
          href={`/${propertySlug}`}
          className="text-sm text-muted hover:text-strong mb-6 inline-block"
        >
          ← Back to {property.name}
        </Link>
        <h1 className="text-3xl font-bold text-strong mb-2">Book {property.name}</h1>
        <p className="text-muted mb-8">
          From <span className="font-semibold">£{nightlyRate.toFixed(0)}</span> / night
          {minNights > 1 && (
            <> · <span className="font-semibold">{minNights} night</span> minimum</>
          )}
        </p>
        <BookingForm
          propertySlug={propertySlug}
          nightlyRate={nightlyRate}
          minNights={minNights}
        />
      </div>
    </main>
  );
}
