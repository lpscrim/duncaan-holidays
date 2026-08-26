import Link from "next/link";
import { CldImage } from "@/_components/UI/CloudinaryImage";
import  Button from "@/_components/UI/Button";
import ContactButton from "@/_components/Contact/ContactButton";
import { getSection, getSiteConfig, type ImageData } from "@/lib/data";
import { bookingEnabled } from "@/lib/features";
import Reviews from "@/app/_components/Home/Reviews";

function ImagePlaceholder({ className = "" }: { className?: string }) {
  return (
    <div className={`bg-secondary/30 flex items-center justify-center ${className}`}>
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
}: {
  propertySlug?: string;
  propertyName?: string;
  latitude?: number;
  longitude?: number;
  reviewsWidgetId?: string;
}) {
  const prefix = propertySlug ? `${propertySlug}-` : "";
  const [aboutSection, locationSection, config] = await Promise.all([
    getSection(`${prefix}about`),
    getSection(`${prefix}location`),
    getSiteConfig(),
  ]);

  const aboutImages = aboutSection?.images ?? [];
  const locationImages = locationSection?.images ?? [];
  const visibleLocationImages = locationImages.slice(0, 2);
  const mapLat = latitude ?? 57.5;
  const mapLng = longitude ?? -6.0;
  const mapQuery = `${mapLat},${mapLng}`;

  const metadata = (() => { try { return JSON.parse(aboutSection?.metadata ?? "{}"); } catch { return {}; } })();
  const stats: { label: string; value: string }[] = metadata.stats ?? [];

  return (
    <>
      <section id="about" className="container mx-auto space-y-4 px-0 pt-12 lg:pt-24">
        <div>
          <div className="mx-auto flex flex-col items-center gap-y-12 py-16 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex-1 px-6">
              <h2 className="text-foreground text-4xl font-bold tracking-tight md:text-5xl xl:text-6xl">
                {aboutSection?.title || "Welcome to Your Property"}
              </h2>
              <p className="text-foreground mt-8 mx-auto max-w-4xl text-lg leading-relaxed xl:mt-14 xl:text-xl">
                {aboutSection?.description ||
                  "Add your property description in the admin panel."}
              </p>
            </div>

            {stats.length > 0 && (
              <div className="w-full max-w-md space-y-4 my-auto px-6">
                {stats.map((stat, i) => (
                  <div
                    key={i}
                    className={`border-border flex items-center justify-between ${i < stats.length - 1 ? "border-b pb-3" : ""}`}
                  >
                    <span className="text-foreground font-medium uppercase">{stat.label}</span>
                    <span className="text-foreground font-medium uppercase">{stat.value}</span>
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
              <div className="bg-secondary/30 relative aspect-video overflow-hidden rounded-sm md:col-span-2 md:aspect-auto">
                {aboutImages[0] ? (
                  <CldImage
                    src={aboutImages[0].publicId}
                    alt={aboutImages[0].alt || "Property photo"}
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 66vw"
                    className="h-full w-full object-cover"
                    quality="auto"
                  />
                ) : <ImagePlaceholder className="h-full w-full" />}
                <div className="bg-background/5 absolute inset-0" />
              </div>
              {aboutImages[1] && (
                <div className="bg-secondary/30 relative hidden aspect-3/4 overflow-hidden rounded-sm md:flex">
                  <CldImage
                    src={aboutImages[1].publicId}
                    alt={aboutImages[1].alt || "Property photo"}
                    fill
                    loading="lazy"
                    sizes="33vw"
                    className="h-full w-full object-cover"
                    quality="auto"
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
                      sizes="33vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                )}
                {aboutImages[3] && (
                  <div className="bg-secondary/30 relative aspect-video overflow-hidden rounded-sm md:col-span-2 md:aspect-auto">
                    <CldImage
                      src={aboutImages[3].publicId}
                      alt={aboutImages[3].alt || "Property photo"}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 66vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                )}
              </div>
            )}

            {aboutImages.length > 4 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {aboutImages[4] && (
                  <div className="bg-secondary/30 relative aspect-video overflow-hidden rounded-sm md:col-span-2 md:aspect-auto">
                    <CldImage
                      src={aboutImages[4].publicId}
                      alt={aboutImages[4].alt || "Property photo"}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 66vw"
                      className="h-full w-full object-cover"
                      quality="auto"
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
                      sizes="33vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Location section */}
        {(locationSection || locationImages.length > 0) && (
          <div className="space-y-4 py-0 xl:py-16">
            <div className="grid grid-cols-1 gap-4 md:items-start md:justify-between">
              <div className="w-full bg-foreground/90 text-background border border-accent/80 mb-8 h-full rounded-md sm:mx-auto md:mb-12">
                <h3 className="px-6 pt-11 pb-6 text-lg  tracking-wide sm:px-14 xl:text-xl">
                  {locationSection?.title || "LOCATION"}
                </h3>
                <p className="px-8 pb-10 text-lg leading-relaxed sm:px-18 xl:text-xl ">
                  {locationSection?.description ||
                    "Add your location description in the admin panel."}
                </p>
              

              <div className=" relative mx-auto px-4 py-2 md:px-16 md:py-8 overflow-hidden rounded-sm">
                <div className="relative overflow-hidden rounded-sm aspect-video w-full max-w-7xl mx-auto border-accent border">
                  <iframe
                    title={`${propertyName || "Property"} location map`}
                    src={`https://www.google.com/maps?q=${mapQuery}&z=12&output=embed`}
                    className="h-full w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
              </div>
            </div>
            </div>

            {visibleLocationImages.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {visibleLocationImages.map((img: ImageData, i: number) => (
                  <div key={i} className="bg-secondary/30 relative aspect-video overflow-hidden rounded-sm">
                    <CldImage
                      src={img.publicId}
                      alt={img.alt || "Location photo"}
                      fill
                      loading="lazy"
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="h-full w-full object-cover"
                      quality="auto"
                    />
                    <div className="bg-background/5 absolute inset-0" />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </section>

      {propertyName && <Reviews propertyName={propertyName} widgetId={reviewsWidgetId ?? ""} />}

      <section id="book" className="container mx-auto px-4 sm:px-2">
        <div className="mx-auto my-16 max-w-3xl space-y-4 rounded-md border bg-surface px-4 py-10 lg:my-32">
          <h2 className="text-foreground px-4 pb-2 text-lg font-semibold tracking-wide xl:text-xl">
            BOOKING
          </h2>
          <p className="text-foreground px-6 text-lg font-medium leading-relaxed xl:text-xl">
            {config.booking_description ||
              "Contact us to check availability and make a booking. We look forward to welcoming you."}
          </p>
          <div className="mx-auto mt-12 mb-8 flex w-full justify-center">
            {bookingEnabled ? (
              <Button>
                  <Link
                  href={propertySlug ? `/${propertySlug}/book` : "/book"}
                  aria-label="Book Now"
                  className="text-foreground bg-primary rounded-sm px-6 py-3 font-semibold transition-all duration-500"
                >
                BOOK NOW
                </Link>
              </Button>
            ) : (
              <ContactButton
                aria-label="Book Now"
                className="text-foreground bg-primary rounded-sm px-6 py-3 font-semibold transition-all duration-500"
                contactPhone={config.contact_phone}
                propertyName={propertyName}
              >
                BOOK NOW
              </ContactButton>
            )}
          </div>
          {config.booking_url && (
            <p className="text-foreground/60 px-6 text-center text-sm">
              Or book directly at{" "}
              <Link
                href={config.booking_url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline transition-colors hover:text-foreground"
              >
                {config.booking_platform || "our booking page"}
              </Link>
            </p>
          )}
        </div>
      </section>
    </>
  );
}
