import { getSection } from "@/lib/data";
import { CldImage } from "@/_components/UI/CloudinaryImage";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import HeroParallax from "./HeroParallax";
import { getPropertyDetails } from "@/lib/propertyDetails";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

function buildVideoUrl(publicId: string) {
  return `https://res.cloudinary.com/${CLOUD_NAME}/video/upload/f_auto,q_auto/${publicId}`;
}

interface HeroProps {
  propertySlug?: string;
  /** Property name shown as the hero title when section.title is empty */
  propertyName?: string;
  /** Site tagline shown beneath the title */
  tagline?: string;
}

export default async function Hero({ propertySlug, propertyName, tagline }: HeroProps) {
  const sectionSlug = propertySlug ? `${propertySlug}-hero` : "hero";
  const section = await getSection(sectionSlug);
  const coverMedia = section?.images?.[0];
  const displayTitle = section?.title || propertyName;
  const baseTagline = section?.subtitle || tagline;
  const locality = propertySlug ? getPropertyDetails(propertySlug)?.locality : undefined;
  const displayTagline =
    locality && !baseTagline?.toLowerCase().includes(locality.toLowerCase())
      ? [locality, baseTagline].filter(Boolean).join(", ")
      : baseTagline;
  const isVideo = coverMedia?.resourceType === "video";

  return (
    <section id="hero" className="flex w-lvw flex-col items-center justify-center">
      <div className="relative h-svh w-lvw overflow-hidden">
        {/* Background media — wrapped in parallax */}
        {coverMedia ? (
          <HeroParallax>
            {isVideo ? (
              <video
                src={buildVideoUrl(coverMedia.publicId)}
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover object-[70%_center] sm:object-[60%_center]"
              />
            ) : (
              <CldImage
                src={coverMedia.publicId}
                alt={coverMedia.alt || displayTitle || "Hero"}
                fill
                priority
                fetchPriority="high"
                crop="fill"
                gravity="auto"
                sizes="(max-width: 768px) 100vw, (max-width: 1280px) 80vw, 1600px"
                className="h-full w-full object-cover object-[45%_center] brightness-105 sm:object-[60%_center]"
                quality="auto"
                format="auto"
                dpr="auto"
              />
            )}
          </HeroParallax>
        ) : (
          <div className="h-full w-full bg-foreground/20 flex items-center justify-center">
            <p className="text-background/60 text-sm">Upload a hero image or video in the admin panel</p>
          </div>
        )}

        {/* Gradient overlays — darken top and bottom edges */}
        <div className="absolute inset-0 bg-linear-to-b from-foreground/50 via-foreground/5 to-foreground/70 pointer-events-none" />

        {/* Centred title + tagline */}
        {displayTitle && (
          <h1 className="absolute -mt-16 inset-0 flex flex-col items-center justify-center pointer-events-none px-6 text-center">
            <span id="title" className="text-4xl md:text-5xl lg:text-6xl text-background drop-shadow-lg fade-in opacity-0">
              {displayTitle}
            </span>{" "}
            <span className="mt-4 w-16 border-b border-background/80 md:mt-6 md:w-24 lg:mt-8 lg:w-32" />
            {displayTagline && (
              <span id="subtitle" className="mt-6 lg:mt-12 text-lg md:text-2xl lg:text-3xl text-white/95 uppercase drop-shadow-lg fade-in-2 opacity-0">
                {displayTagline}
              </span>
            )}
          </h1>
        )}

        {/* Scroll indicator */}
        <div
          aria-hidden="true"
          className="absolute bottom-40 left-1/2 -translate-x-1/2 animate-bounce pointer-events-none"
        >
          <ChevronDownIcon className="size-5 text-background/60" strokeWidth={2} />
        </div>
      </div>
    </section>
  );
}