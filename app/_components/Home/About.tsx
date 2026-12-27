import { CldImage } from "@/_components/UI/CloudinaryImage";
import { getSection, getSiteConfig } from "@/lib/data";
import { bookingEnabled } from "@/lib/features";
import { getSeasonPricing } from "@/lib/seasonPricing";
import Reviews from "@/app/_components/Home/Reviews";
import LocationSection from "@/_components/Home/LocationSection";
import HostSection from "@/_components/Home/HostSection";
import BookSection from "@/_components/Home/BookSection";
import FeatureSection from "@/_components/Home/FeatureSection";
import ThingsToKnowAccordion from "@/_components/Home/ThingsToKnowAccordion";
import { formatRichText } from "@/lib/formatText";
import { DEFAULT_FEATURE_GROUPS_BY_PROPERTY } from "@/lib/defaultFeatureGroups";
import Link from "next/link";

const DEFAULT_HOST_FACTS = [
  "Lives in Sconser, Isle of Skye",
  "Pets: Morris our lovely lurcher dog.",
  "Hosting for 10 years",
];

const DEFAULT_HOST_DESCRIPTION = `Hi. Myself and husband Richard moved permanently to Skye after selling our business in York. We are very sociable, well travelled and love the outdoor life. We cycle and kayak together and do yoga and Richard loves to make home brew and cook. We are both vegan and enjoy the garden, and our dog Morris the lurcher.`;

const DEFAULT_REVIEW_LINKS: Record<string, string> = {
  "park-house":
    "https://www.airbnb.co.uk/rooms/23992558/reviews?source_impression_id=p3_1787763940_P3ofkYtfAq7M7OBe&review_page_entrypoint=show_all",
  "the-rest":
    "https://www.airbnb.co.uk/rooms/49795691/reviews?source_impression_id=p3_1787782783_P3-eCzwlGW_DGim7&review_page_entrypoint=show_all",
};

function ImagePlaceholder({ className = "" }: { className?: string }) {
  return (
    <div
      className={`bg-secondary/30 flex items-center justify-center ${className}`}
    >
      <span className="text-foreground/30 text-xs">No image</span>
    </div>
  );
}

export default async function About({
  propertySlug,
  propertyName,
  latitude,
  longitude,
  reviewsWidgetId,
  thingsToKnow,
  minNights = 1,
}: {
  propertySlug?: string;
  propertyName?: string;
  latitude?: number;
  longitude?: number;
  reviewsWidgetId?: string;
  thingsToKnow?: string;
  minNights?: number;
}) {
  const prefix = propertySlug ? `${propertySlug}-` : "";
  const [aboutSection, locationSection, hostSection, config] =
    await Promise.all([
      getSection(`${prefix}about`),
      getSection(`${prefix}location`),
      getSection(`${prefix}host`),
      getSiteConfig(),
    ]);

  const aboutImages = aboutSection?.images ?? [];

  const metadata = (() => {
    try {
      return JSON.parse(aboutSection?.metadata ?? "{}");
    } catch {
      return {};
    }
  })();
  const hostMetadata = (() => {
    try {
      return JSON.parse(hostSection?.metadata ?? "{}");
    } catch {
      return {};
    }
  })();
  const stats: { label: string; value: string }[] = metadata.stats ?? [];
  const featureGroups: Array<{ title: string; items: string[] }> =
    Array.isArray(metadata.featureGroups) && metadata.featureGroups.length > 0
      ? metadata.featureGroups
      : propertySlug
        ? (DEFAULT_FEATURE_GROUPS_BY_PROPERTY[propertySlug] ?? [])
        : [];
  const features: { label: string }[] = metadata.features ?? [];
  const hostFacts: string[] = hostMetadata.facts ?? DEFAULT_HOST_FACTS;
  const reviewLink = propertySlug
    ? (DEFAULT_REVIEW_LINKS[propertySlug] ??
      "https://www.airbnb.co.uk/rooms/23992558/reviews?source_impression_id=p3_1787763940_P3ofkYtfAq7M7OBe&review_page_entrypoint=show_all")
    : "https://www.airbnb.co.uk/rooms/23992558/reviews?source_impression_id=p3_1787763940_P3ofkYtfAq7M7OBe&review_page_entrypoint=show_all";

  const propertyThingsToKnow = (() => {
    try {
      const parsed = JSON.parse(thingsToKnow || "{}");
      return [
        {
          key: "cancellation-policy",
          label: "Cancellation policy",
          content: formatRichText(parsed.cancellationPolicy || "Free cancellation up to 7 days before check-in."),
        },
        {
          key: "house-rules",
          label: "House rules",
          content: formatRichText(parsed.houseRules || "Check-in is from 3pm and check-out is by 10am."),
        },
        {
          key: "safety",
          label: "Safety",
          content: formatRichText(parsed.safety || "Please follow the house safety instructions and fire guidance provided on arrival."),
        },
      ];
    } catch {
      return [
        {
          key: "cancellation-policy",
          label: "Cancellation policy",
          content: formatRichText("Free cancellation up to 7 days before check-in."),
        },
        {
          key: "house-rules",
          label: "House rules",
          content: formatRichText("Check-in is from 3pm and check-out is by 10am."),
        },
        {
          key: "safety",
          label: "Safety",
          content: formatRichText("Please follow the house safety instructions and fire guidance provided on arrival."),
        },
      ];
    }
  })();

  const licenceDetails = (() => {
    try {
      const { licenceNumber, epcRating } = JSON.parse(thingsToKnow || "{}");
      return [
        ...(licenceNumber ? [`Short-term let licence number: ${licenceNumber}`] : []),
        ...(epcRating ? [`EPC rating: ${epcRating}`] : []),
      ];
    } catch {
      return [];
    }
  })();

  return (
    <>
      <section
        id="about"
        className="container mx-auto space-y-4 px-0 pt-12 pb-8 xl:pb-16 xl:pt-24"
      >
        <div>
          <div className="mx-auto flex flex-col items-center gap-y-12 py-16 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1 px-4">
              <h2 className="text-foreground text-4xl font-bold tracking-tight xl:text-5xl">
                {aboutSection?.title || "Welcome to Your Property"}
              </h2>
              <div
                className="text-foreground mt-8 mx-auto max-w-5xl text-lg leading-relaxed xl:mt-14 xl:text-xl"
                dangerouslySetInnerHTML={{
                  __html: formatRichText(
                    aboutSection?.description ||
                      "Add your property description in the admin panel.",
                  ),
                }}
              />
            </div>

            {stats.length > 0 && (
              <div className="w-full max-w-md space-y-4 my-auto px-6">
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    className={`border-border flex items-center justify-between ${i < stats.length - 1 ? "border-b pb-3" : ""}`}
                  >
                    <span className="text-foreground font-medium uppercase">
                      {stat.label}
                    </span>
                    <span className="text-foreground font-medium uppercase">
                      {stat.value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* About image grid */}
        {aboutImages.length > 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="bg-secondary/30 relative aspect-3/2 overflow-hidden rounded-sm md:col-span-2 md:aspect-auto">
                {aboutImages[0] ? (
                  <CldImage
                    src={aboutImages[0].publicId}
                    alt={aboutImages[0].alt || "Property photo"}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 66vw"
                    className="h-full w-full object-cover"
                    quality="auto"
                    format="auto"
                    dpr="auto"
                  />
                ) : (
                  <ImagePlaceholder className="h-full w-full" />
                )}
                <div className="bg-background/5 absolute inset-0" />
              </div>
              {aboutImages[1] && (
                <div className="bg-secondary/30 relative hidden aspect-3/4 overflow-hidden rounded-sm md:flex">
                  <CldImage
                    src={aboutImages[1].publicId}
                    alt={aboutImages[1].alt || "Property photo"}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="h-full w-full object-cover"
                    quality="auto"
                    format="auto"
                    dpr="auto"
                  />
                  <div className="bg-background/5 absolute inset-0" />
                </div>
              )}
            </div>

            {aboutImages.length > 2 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {aboutImages[2] && (
                  <div className="bg-secondary/30 relative hidden aspect-3/4 overflow-hidden rounded-sm md:flex">
                    <CldImage
                      src={aboutImages[2].publicId}
                      alt={aboutImages[2].alt || "Property photo"}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                      format="auto"
                      dpr="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                )}
                {aboutImages[3] && (
                  <div className="bg-secondary/30 relative aspect-3/2 overflow-hidden rounded-sm md:col-span-2 md:aspect-auto">
                    <CldImage
                      src={aboutImages[3].publicId}
                      alt={aboutImages[3].alt || "Property photo"}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 66vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                      format="auto"
                      dpr="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                )}
              </div>
            )}

            {aboutImages.length > 4 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {aboutImages[4] && (
                  <div className="bg-secondary/30 relative aspect-3/2 overflow-hidden rounded-sm md:col-span-2 md:aspect-auto">
                    <CldImage
                      src={aboutImages[4].publicId}
                      alt={aboutImages[4].alt || "Property photo"}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 66vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                      format="auto"
                      dpr="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                )}
                {aboutImages[5] && (
                  <div className="bg-secondary/30 relative hidden aspect-3/4 overflow-hidden rounded-sm md:flex">
                    <CldImage
                      src={aboutImages[5].publicId}
                      alt={aboutImages[5].alt || "Property photo"}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                      format="auto"
                      dpr="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
        <div className="w-full pt-8 flex mx-auto items-center justify-center ">
          <Link
            href={propertySlug ? `/${propertySlug}/rooms` : "/rooms"}
            className="inline-flex min-h-[40px] items-center justify-center rounded-sm bg-primary px-6 py-3 text-base font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110"
          >
            View all rooms
          </Link>
        </div>
      </section>
      
      <div className="border-t border-border/60">
        <LocationSection
          propertyName={propertyName}
          latitude={latitude}
          longitude={longitude}
          locationSection={locationSection}
        />
      </div>

      <div className="w-full border-t border-border/60">
        <FeatureSection groups={featureGroups} features={features} />
      </div>

      <div className="border-t border-border/60">
        <HostSection
          propertySlug={propertySlug}
          hostSection={hostSection}
          hostFacts={hostFacts}
          hostDescription={DEFAULT_HOST_DESCRIPTION}
          reviewLink={reviewLink}
        />
      </div>

      {propertyName && (
        <div className="border-t border-border/60">
          <Reviews propertyName={propertyName} widgetId={reviewsWidgetId ?? ""} />
        </div>
      )}

      <div className="border-t border-border/60">
        <ThingsToKnowAccordion items={propertyThingsToKnow} />
        {licenceDetails.length > 0 && (
          <p className="container mx-auto px-5 pb-8 text-base text-foreground/80 sm:px-6">
            {licenceDetails.join(" · ")}
          </p>
        )}
      </div>

      <div className="border-t border-border/60">
        <BookSection
          propertyName={propertyName}
          propertySlug={propertySlug}
          bookingDescription={config.booking_description}
          bookingEnabled={bookingEnabled}
          contactPhone={config.contact_phone}
          minNights={minNights}
          seasonPricing={propertySlug ? getSeasonPricing(config, propertySlug) : undefined}
        />
      </div>
    </>
  );
}
