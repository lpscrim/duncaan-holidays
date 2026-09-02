import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CldImage } from "@/_components/UI/CloudinaryImage";
import { getPropertyBySlug, getPropertyRoomSections, getSection, getSiteConfig } from "@/lib/data";
import { formatRichText } from "@/lib/formatText";
import ThingsToKnowAccordion from "@/_components/Home/ThingsToKnowAccordion";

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
  const siteName = config.site_name || "Your Property";
  return {
    title: `Rooms & Features | ${property.name} | ${siteName}`,
    description: config[`${propertySlug}_rooms_description`] || `Explore the rooms and features at ${property.name}.`,
    alternates: { canonical: `/${propertySlug}/rooms` },
    openGraph: {
      title: `Rooms & Features | ${property.name} | ${siteName}`,
      description: config[`${propertySlug}_rooms_description`] || `Explore the rooms and features at ${property.name}.`,
      url: `/${propertySlug}/rooms`,
      type: "website",
    },
  };
}

function HeroImage({ image, priority = false }: { image: { publicId: string; alt: string }; priority?: boolean }) {
  return (
    <div className="w-full lg:max-w-md xl:max-w-[496px]">
      <div className="relative aspect-3/2 bg-secondary/30 rounded-sm overflow-hidden">
        <CldImage
          src={image.publicId}
          alt={image.alt || "Room photo"}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 496px"
          className="object-cover"
          quality="auto"
          format="auto"
          dpr="auto"
        />
        <div className="bg-background/0 absolute inset-0" />
      </div>
    </div>
  );
}

function ExtraImagesGrid({ images, wideFirst }: { images: { publicId: string; alt: string }[]; wideFirst: boolean }) {
  if (images.length === 0) return null;
  const [a, b] = images;
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {a && (
        <div className={`relative aspect-3/2 bg-secondary/30 rounded-sm overflow-hidden ${wideFirst ? "md:col-span-2" : "md:aspect-auto"}`}>
          <CldImage src={a.publicId} alt={a.alt || "Room photo"} fill loading="lazy"
            sizes={wideFirst ? "(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"}
            className="object-cover" quality="auto" format="auto" dpr="auto" />
          <div className="bg-background/5 absolute inset-0" />
        </div>
      )}
      {b && (
        <div className={`relative aspect-3/2 bg-secondary/30 rounded-sm overflow-hidden ${!wideFirst ? "md:col-span-2" : "md:aspect-auto"}`}>
          <CldImage src={b.publicId} alt={b.alt || "Room photo"} fill loading="lazy"
            sizes={!wideFirst ? "(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 50vw" : "(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"}
            className="object-cover" quality="auto" format="auto" dpr="auto" />
          <div className="bg-background/5 absolute inset-0" />
        </div>
      )}
    </div>
  );
}

export default async function PropertyRoomsPage({ params }: Props) {
  const { propertySlug } = await params;

  const [property, roomSections, aboutSection, config] = await Promise.all([
    getPropertyBySlug(propertySlug),
    getPropertyRoomSections(propertySlug),
    getSection(`${propertySlug}-about`),
    getSiteConfig(),
  ]);

  type RoomSectionItem = {
    id: string;
    name: string;
    title: string | null;
    subtitle: string | null;
    description: string | null;
    images: Array<{ publicId: string; alt: string }>;
  };

  const typedRoomSections: RoomSectionItem[] = roomSections as RoomSectionItem[];

  if (!property || !property.isActive) notFound();

  const aboutMetadata = (() => {
    try { return JSON.parse(aboutSection?.metadata ?? "{}"); } catch { return {}; }
  })();
  const features: { label: string }[] = aboutMetadata.features ?? [];
  const roomsIntro = config[`${propertySlug}_rooms_intro`] || `Explore all that ${property.name} has to offer.`;

  const propertyThingsToKnow = (() => {
    try {
      const parsed = JSON.parse(property.thingsToKnow || "{}");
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

  return (
    <main id="main-content">
    <section id="rooms" className="container mx-auto space-y-16 px-2 py-16 lg:py-24">
      <div className="text-center max-w-4xl mx-auto space-y-4 pt-12 pb-8 border-b border-foreground/20">
        <div className="px-4">
          <h2 className="text-foreground/70 mb-4 md:mb-8 text-xl md:text-2xl lg:text-3xl font-medium tracking-wide">
            {property.name}
          </h2>
          <h1 className="text-foreground text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl pb-4 md:pb-8">
             Rooms & Features
          </h1>
          
          <p className="px-4 py-4 md:py-6 text-foreground max-w-3xl text-lg xl:text-xl font-medium leading-relaxed mx-auto">
            {roomsIntro}
          </p>
        </div>
      </div>

      {roomSections.length === 0 && (
        <div className="text-center py-24 text-foreground/40">
          <p>Room content will appear here once added in the admin panel.</p>
        </div>
      )}

      {typedRoomSections.map((section: RoomSectionItem, index) => {
        const isEven = index % 2 === 0;
        const [hero, ...extras] = section.images;
        return (
          <div key={section.id} className="space-y-4">
            <div className={`flex flex-col gap-y-8 ${isEven ? "lg:flex-row" : "lg:flex-row-reverse"} lg:items-start lg:justify-between`}>
              <div className="px-8 lg:px-12 py-4 flex-1">
                <h2 className="text-foreground text-3xl font-bold tracking-tight md:text-4xl xl:text-5xl">
                  {section.title || section.name}
                </h2>
                <div className="w-16 h-1 bg-accent my-4 rounded" />
                {section.subtitle && (
                  <p className="text-foreground/70 text-xl mb-2 italic">{section.subtitle}</p>
                )}
                <div
                  className="px-4 text-foreground max-w-3xl text-lg xl:text-xl font-medium leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html: formatRichText(section.description || "Description coming soon."),
                  }}
                />
              </div>
              {hero && <HeroImage image={hero} priority={index === 0} />}
            </div>
            <ExtraImagesGrid images={extras.slice(0, 2)} wideFirst={isEven} />
          </div>
        );
      })}

      {features.length > 0 && (
        <div className="py-8 xl:py-12 rounded-lg bg-foreground text-background">
          <h3 className="px-6 sm:px-12 text-background mb-6 text-lg font-semibold tracking-wide xl:text-xl">
            {aboutSection?.subtitle || "FEATURES & AMENITIES"}
          </h3>
          <div className="px-8 sm:px-16 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
            {features.map((f, i) => (
              <div key={i} className="flex items-center gap-2">
                <svg className="text-primary h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm font-medium">{f.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <ThingsToKnowAccordion items={propertyThingsToKnow} />
    </section>
    </main>
  );
}
