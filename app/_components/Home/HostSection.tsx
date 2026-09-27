import Link from "next/link";
import Button from "@/_components/UI/Button";
import { CldImage } from "@/_components/UI/CloudinaryImage";
import type { ImageData } from "@/lib/data";
import { formatRichText } from "@/lib/formatText";

type HostSectionProps = {
  propertySlug?: string;
  hostSection?: {
    title?: string | null;
    description?: string | null;
    images?: ImageData[];
    metadata?: string | null;
  } | null;
  hostFacts: string[];
  hostDescription: string;
  reviewLink: string;
};

export default function HostSection({
  propertySlug,
  hostSection,
  hostFacts,
  hostDescription,
  reviewLink,
}: HostSectionProps) {
  const hostImage = hostSection?.images?.[0];

  return (
    <section id="host" className="container mx-auto px-4 py-8 lg:py-16">
      <div className="rounded-3xl border border-border bg-secondary/20  shadow-[0_15px_40px_rgba(15,23,42,0.04)] p-4 md:p-8 lg:p-10">
        <div className="grid items-center gap-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-10">
          <div className="bg-secondary/30 relative aspect-4/5 overflow-hidden rounded-full">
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

            <div
              className="text-lg leading-relaxed text-foreground/80"
              dangerouslySetInnerHTML={{
                __html: formatRichText(hostSection?.description || hostDescription),
              }}
            />

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={propertySlug ? `/${propertySlug}/rooms` : "/rooms"}
                className="inline-flex min-h-[44px] items-center justify-center rounded-sm bg-primary px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110"
              >
                View rooms
              </Link>

              <Link
                href={reviewLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-sm border border-foreground/30 bg-transparent px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110"
              >
                See our reviews on Airbnb
              </Link>
            </div>

            <Link
              href={propertySlug ? `/${propertySlug}/rooms#things-to-know` : "/rooms#things-to-know"}
              className="inline-flex items-center gap-1 font-medium text-foreground/70 transition hover:text-foreground"
            >
              Things to know
              <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
