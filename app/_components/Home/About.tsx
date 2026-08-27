import Link from "next/link";
import { CldImage } from "@/_components/UI/CloudinaryImage";
import Button from "@/_components/UI/Button";
import ContactButton from "@/_components/Contact/ContactButton";
import { getSection, getSiteConfig, type ImageData } from "@/lib/data";
import { bookingEnabled } from "@/lib/features";
import Reviews from "@/app/_components/Home/Reviews";
import Image from "next/image";

const DEFAULT_HOST_FACTS = [
  "Lives in Scotland, United Kingdom",
  "Pets: Morris our lovely lurcher dog.",
  "Business",
  "Identity verified",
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
}: {
  propertySlug?: string;
  propertyName?: string;
  latitude?: number;
  longitude?: number;
  reviewsWidgetId?: string;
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
  const locationImages = locationSection?.images ?? [];
  const hostImages = hostSection?.images ?? [];
  const visibleLocationImages = locationImages.slice(0, 2);
  const mapLat = latitude ?? 57.5;
  const mapLng = longitude ?? -6.0;
  const mapQuery = `${mapLat},${mapLng}`;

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
  const hostFacts: string[] = hostMetadata.facts ?? DEFAULT_HOST_FACTS;
  const hostImage = hostImages[0];
  const reviewLink = propertySlug
    ? (DEFAULT_REVIEW_LINKS[propertySlug] ??
      "https://www.airbnb.co.uk/rooms/23992558/reviews?source_impression_id=p3_1787763940_P3ofkYtfAq7M7OBe&review_page_entrypoint=show_all")
    : "https://www.airbnb.co.uk/rooms/23992558/reviews?source_impression_id=p3_1787763940_P3ofkYtfAq7M7OBe&review_page_entrypoint=show_all";

  return (
    <>
      <section
        id="about"
        className="container mx-auto space-y-4 px-0 pt-12 pb-8 xl:pb-16 xl:pt-24"
      >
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
      </section>
      {/* Location section */}

      {(locationSection || locationImages.length > 0) && (
        <section id="location" className="container mx-auto space-y-4 py-8 xl:py-16">
            <div className="grid grid-cols-1 gap-4 md:items-start md:justify-between">
              <div className="w-full bg-foreground/95 text-background h-full rounded-sm sm:mx-auto ">
                <div className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-10 lg:p-10 ">
                  <div>
                    <h3 className="px-6 pt-11 pb-6 text-lg tracking-wide sm:px-14 lg:px-0 lg:pt-0 xl:text-xl">
                      {locationSection?.title || "Where You'll be staying"}
                    </h3>
                    <p className="px-8 pb-10 text-lg leading-relaxed sm:px-18 lg:px-0 lg:pb-0 xl:text-xl">
                      {locationSection?.description ||
                        "Add your location description in the admin panel."}
                    </p>
                  </div>

                  <div className="relative mx-auto px-4 py-2 md:px-16 md:py-8 lg:p-0 overflow-hidden rounded-sm ">
                    <div className="relative overflow-hidden rounded-sm aspect-video w-full max-w-6xl min-h-95 mx-auto">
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
            </div>

            {visibleLocationImages.length > 0 && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {visibleLocationImages.map((img: ImageData, i: number) => (
                  <div
                    key={i}
                    className="bg-secondary/30 relative aspect-video overflow-hidden rounded-sm"
                  >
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
        </section>
      )}

      {(hostSection || hostImages.length > 0 || true) && (
        <section id="host" className="container mx-auto px-4 py-8 lg:py-16">
          <div className="rounded-[28px] border border-border bg-white/5 p-4 md:p-8 lg:p-10">
            <div className="grid items-center gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
              <div className="bg-secondary/30 relative aspect-4/5 overflow-hidden rounded-2xl">
                {hostImage ? (
                  <CldImage
                    src={hostImage.publicId}
                    alt={hostImage.alt || "Host portrait"}
                    fill
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 320px"
                    className="h-full w-full object-cover"
                    quality="auto"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-secondary/40 text-sm text-foreground/60">
                    Host photo
                  </div>
                )}
              </div>

              <div className="space-y-5">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-foreground/70">
                  Meet your host
                </p>
                <h3 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                  {hostSection?.title || "About Fiona"}
                </h3>

                <ul className="grid gap-2 text-base text-foreground/90 md:grid-cols-2">
                  {hostFacts.map((fact, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="mt-2 inline-block h-1.5 w-1.5 rounded-full bg-foreground" />
                      <span>{fact}</span>
                    </li>
                  ))}
                </ul>

                <p className="text-lg leading-relaxed text-foreground/80">
                  {hostSection?.description || DEFAULT_HOST_DESCRIPTION}
                </p>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button className="rounded-sm bg-primary px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground">
                    <Link
                      href={propertySlug ? `/${propertySlug}/rooms` : "/rooms"}
                      className="text-foreground"
                    >
                      View rooms
                    </Link>
                  </Button>

                  <Button className="rounded-sm border border-foreground/30 bg-transparent px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground">
                    <Link
                      href={reviewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-foreground"
                    >
                      See our reviews on Airbnb
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {propertyName && (
        <Reviews propertyName={propertyName} widgetId={reviewsWidgetId ?? ""} />
      )}

      <section id="book" className="container mx-auto px-4 py-8 xl:py-16">
        <div className="relative isolate overflow-hidden rounded-sm border border-border bg-secondary/30 shadow-[0_25px_80px_rgba(15,23,42,0.12)]">
          <div className="absolute inset-0">
            <Image
              src={"/Sconser.webp"}
              alt={"Sconser view image"}
              fill
              loading="lazy"
              sizes="(max-width: 1024px) 100vw, 1200px"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/60 to-foreground/30" />

          <div className="relative z-10 grid min-h-[75svh] items-center gap-8 px-5 py-8 lg:py-16 md:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-12">
            <div className="max-w-xl text-background">
              <p className="mb-4 inline-flex  px-3 py-1 text-xs font-semibold uppercase tracking-[0.5em] text-background/80 backdrop-blur-sm">
                Booking
              </p>
              <h2 className="text-4xl font-bold tracking-tight md:text-5xl xl:text-6xl">
                {propertyName || "Stay with us"}
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-background/80 md:text-lg">
                {config.booking_description ||
                  "Contact us to check availability and make a booking. We look forward to welcoming you."}
              </p>
            </div>

            <div className="lg:justify-self-end mx-8 sm:mx-0">
              <div className="hidden w-full max-w-xl rounded-sm border border-white/20 bg-surface/95 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.25)] backdrop-blur-sm md:p-6 lg:block">
                <div className="mb-5 flex items-baseline justify-between gap-3">
                  <div>
                    <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-foreground/60">
                      {propertyName || "Property"}
                    </p>
                    <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                      Book your stay
                    </h3>
                  </div>
                </div>

                <form className="space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block text-sm text-foreground/80">
                      <span className="mb-2 block font-medium">First name</span>
                      <input
                        type="text"
                        className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30"
                        placeholder="First name"
                      />
                    </label>

                    <label className="block text-sm text-foreground/80">
                      <span className="mb-2 block font-medium">Last name</span>
                      <input
                        type="text"
                        className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30"
                        placeholder="Last name"
                      />
                    </label>
                  </div>

                  <div className="rounded-md border border-border bg-secondary/20 p-3">

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
 
                      <label className="block text-sm text-foreground/80">
                        <span className="mb-2 block font-medium">Check-in</span>
                        <input
                          type="date"
                          className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30"
                        />
                      </label>

                      <label className="block text-sm text-foreground/80">
                        <span className="mb-2 block font-medium">Check-out</span>
                        <input
                          type="date"
                          className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30"
                        />
                      </label>

                      <label className="block text-sm text-foreground/80 sm:col-span-2">
                        <span className="mb-2 block font-medium">Guests</span>
                          {propertyName === 'The Rest' ? 
                          <select className="w-full rounded-md border border-border bg-secondary/40 px-2 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30">

                            <option>1 guest</option>
                            <option>2 guests</option>
                          </select>
                          :  
                          <select className="w-full rounded-md border border-border bg-secondary/40 px-2 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30">
                            <option>1 guest</option>
                            <option>2 guests</option>
                            <option>3 guests</option>
                            <option>4 guests</option>
                            <option>5 guests</option>
                            <option>6 guests</option>
                          </select> 
                        } 
                          
                        
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block text-sm text-foreground/80">
                      <span className="mb-2 block font-medium">Email</span>
                      <input
                        type="email"
                        className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30"
                        placeholder="Email"
                      />
                    </label>

                    <label className="block text-sm text-foreground/80">
                      <span className="mb-2 block font-medium">Phone number</span>
                      <input
                        type="tel"
                        className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30"
                        placeholder="UK"
                      />
                    </label>
                  </div>

                  <label className="block text-sm text-foreground/80">
                    <span className="mb-2 block font-medium">Message</span>
                    <textarea
                      rows={4}
                      className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30"
                      placeholder="Message"
                    />
                  </label>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full rounded-sm bg-primary px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110"
                    >
                      Send
                    </button>
                  </div>
                </form>
              </div>

              <div className="w-full max-w-sm  lg:max-w-md rounded-sm mx-auto lg:mx-0 lg:border border-white/20 lg:bg-surface/95 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.25)] lg:backdrop-blur-sm lg:p-6 lg:hidden">
                <div className="mb-4 hidden lg:block ">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-foreground/60">
                    {propertyName || "Property"}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                    Book your stay
                  </h3>
                </div>

                {bookingEnabled ? (
                  <div className="flex justify-center">
                    <Link
                      href={propertySlug ? `/${propertySlug}/book` : "/book"}
                      aria-label="Book Now"
                      className="block w-full max-w-sm rounded-sm bg-primary px-5 py-3 text-center text-sm font-semibold uppercase tracking-wide text-foreground"
                    >
                      Book now
                    </Link>
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <ContactButton
                      aria-label="Book Now"
                      className="w-full max-w-sm rounded-sm bg-primary px-8 text-center py-4 text-sm font-semibold uppercase tracking-wide text-foreground"
                      contactPhone={config.contact_phone}
                      propertyName={propertyName}
                    >
                      Book now
                    </ContactButton>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
