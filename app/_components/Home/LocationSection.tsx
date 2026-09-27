import { CldImage } from "@/_components/UI/CloudinaryImage";
import type { ImageData } from "@/lib/data";
import { formatRichText } from "@/lib/formatText";

type LocationSectionProps = {
  propertyName?: string;
  latitude?: number;
  longitude?: number;
  locationSection?: {
    title?: string | null;
    description?: string | null;
    images?: ImageData[];
  } | null;
};

export default function LocationSection({
  propertyName,
  latitude,
  longitude,
  locationSection,
}: LocationSectionProps) {
  const locationImages = locationSection?.images ?? [];
  const visibleLocationImages = locationImages.slice(0, 2);
  const mapLat = latitude ?? 57.5;
  const mapLng = longitude ?? -6.0;
  const mapQuery = `${mapLat},${mapLng}`;

  if (!(locationSection || locationImages.length > 0)) {
    return null;
  }

  return (
    <section id="location" className="container mx-auto space-y-4 py-8 xl:py-16">
      <div className="grid grid-cols-1 gap-4 md:items-start md:justify-between">
        <div className="w-full bg-secondary/20  shadow-[0_15px_40px_rgba(15,23,42,0.04)] text-text border border-strong h-full rounded-sm sm:mx-auto ">
          <div className="lg:grid lg:grid-cols-2 lg:items-center lg:gap-10 lg:p-10 ">
            <div>
              <h3 className="px-6 pt-11 pb-6 text-2xl font-bold tracking-wide sm:px-14 lg:px-0 lg:pt-0 xl:text-4xl">
                {locationSection?.title || "Where You'll be staying"}
              </h3>
              <div
                className="px-8 pb-10 text-lg leading-relaxed sm:px-18 lg:px-4 lg:pb-0 xl:text-xl"
                dangerouslySetInnerHTML={{
                  __html: formatRichText(
                    locationSection?.description || "Add your location description in the admin panel."
                  ),
                }}
              />
            </div>

            <div className="relative mx-auto px-4 py-2 md:px-16 md:py-8 lg:p-0 overflow-hidden rounded-sm ">
              <div className="relative overflow-hidden rounded-sm border border-strong aspect-3/2 w-full max-w-6xl min-h-60 xl:min-h-95 mx-auto">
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
              className="bg-secondary/30 relative aspect-3/2 overflow-hidden rounded-sm"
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
  );
}
