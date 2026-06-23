import { getSection } from "@/lib/data";
import { CldImage } from "@/components/UI/CloudinaryImage";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

function buildVideoUrl(publicId: string) {
  return `https://res.cloudinary.com/${CLOUD_NAME}/video/upload/f_auto,q_auto/${publicId}`;
}

interface HeroProps {
  /** When provided, looks up `${propertySlug}-hero`. Defaults to "hero". */
  propertySlug?: string;
}

export default async function Hero({ propertySlug }: HeroProps) {
  const sectionSlug = propertySlug ? `${propertySlug}-hero` : "hero";
  const section = await getSection(sectionSlug);
  const coverMedia = section?.images?.[0];
  const siteName = section?.title || "Your Property";
  const isVideo = coverMedia?.resourceType === "video";

  return (
    <section id="hero" className="flex w-lvw flex-col items-center justify-center">
      <div className="relative h-svh w-lvw overflow-hidden">
        <h1 className="sr-only">{siteName}</h1>
        {coverMedia ? (
          isVideo ? (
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
              alt={coverMedia.alt || siteName}
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              className="h-full w-full object-cover object-[70%_center] brightness-105 sm:object-[60%_center]"
              quality="auto"
            />
          )
        ) : (
          <div className="h-full w-full bg-foreground/20 flex items-center justify-center">
            <p className="text-background/60 text-sm">Upload a hero image or video in the admin panel</p>
          </div>
        )}
      </div>
    </section>
  );
}