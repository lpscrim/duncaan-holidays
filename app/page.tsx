import Link from "next/link";
import { getActiveProperties, getSection, getSiteConfig } from "@/lib/data";
import { CldImage } from "@/_components/UI/CloudinaryImage";
import type { Metadata } from "next";
import {bookingEnabled} from "@/lib/features";
import { getSiteUrl } from "@/app/lib/siteUrl";

type ActiveProperty = Awaited<ReturnType<typeof getActiveProperties>>[number];

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const siteName = config.site_name || "Dun Caan Holidays";
  const title = `Isle of Skye Holiday Cottages & Accommodation | ${siteName}`;
  const description =
    config.meta_description ||
    `Book self-catering holiday cottages on the Isle of Skye, Scotland. ${siteName} offers comfortable, well-located accommodation for your Skye getaway.`;

  return {
    title,
    description,
    keywords: [
      "Isle of Skye accommodation",
      "Isle of Skye holiday cottages",
      "places to stay on Skye",
      "Skye self catering",
      "Isle of Skye holiday let",
    ],
    alternates: { canonical: "/" },
    openGraph: {
      title,
      description,
      url: "/",
      siteName,
      locale: "en_GB",
      type: "website",
    },
  };
}

export default async function Home() {
  const [properties, config] = await Promise.all([
    getActiveProperties(),
    getSiteConfig(),
  ]);

  const heroSections = await Promise.all(
    properties.map((property: ActiveProperty) => getSection(`${property.slug}-hero`))
  );
  const heroImageByPropertyId = new Map(
    properties.map((property: ActiveProperty, index: number) => [property.id, heroSections[index]?.images?.[0]])
  );

  const siteName = config.site_name || "Skye Retreats";
  const tagline = config.site_tagline || "Isle of Skye, Scotland";
  const siteUrl = getSiteUrl();

  // Structured data helps search engines associate each property with the Isle of Skye.
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: properties.map((property: ActiveProperty, index: number) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "LodgingBusiness",
        name: property.name,
        url: `${siteUrl}/${property.slug}`,
        address: {
          "@type": "PostalAddress",
          addressRegion: "Isle of Skye",
          addressCountry: "GB",
        },
      },
    })),
  };

  return (
    <main id="main-content" className="relative isolate flex min-h-lvh w-full flex-col items-start justify-items-start sm:justify-around px-4 py-24 sm:py-48 font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <div
        className="fixed inset-x-0 top-0 h-lvh z-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/storr.webp')",
        }}
      />
      <div className="fixed inset-x-0 top-0 h-lvh z-0 bg-overlay" />
      <div className="relative z-10 mx-auto mb-32 xl:mb-64 w-full max-w-4xl text-center space-y-6">
        <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tight text-white">{siteName}</h1>
        <p className="text-2xl sm:text-3xl xl:text-4xl text-background">{tagline}</p>
      </div>

      {properties.length === 0 ? (
        <p className="relative z-10 text-sm text-subtle">No properties available at the moment.</p>
      ) : (
        <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-wrap justify-center gap-8 xl:gap-12">
          {properties.map((property: ActiveProperty) => {
            const heroImage = heroImageByPropertyId.get(property.id);
            return (
            <Link
              key={property.id}
              href={`/${property.slug}`}
              className="group relative flex w-full max-w-md flex-col overflow-hidden rounded-xl border border-white/20 bg-accent/70 hover:bg-accent/90 shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_28px_90px_rgba(15,23,42,0.22)]"
            >
              <div className="relative h-56 w-full overflow-hidden sm:h-64">
                {heroImage ? (
                  <CldImage
                    src={heroImage.publicId}
                    alt={heroImage.alt || property.name}
                    fill
                    crop="fill"
                    gravity="auto"
                    sizes="(max-width: 768px) 100vw, 448px"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    quality="auto"
                    format="auto"
                    dpr="auto"
                  />
                ) : (
                  <div className="h-full w-full bg-linear-to-br from-foreground/10 to-accent/40" />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-foreground/55 via-foreground/10 to-transparent" />
              </div>

              <div className="flex flex-1 flex-col justify-between px-6 py-6 sm:px-7 sm:py-7">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-foreground/60">
                    {property.type === "group" ? "Property group" : "Stay with us"}
                  </p>
                  <h2 className="mt-3 text-2xl sm:text-[2rem] font-semibold tracking-tight text-foreground">
                    {property.name}
                  </h2>
                </div>

                <div className="mt-7 flex items-end justify-between gap-3">
                  <div className="space-y-1">
                    {bookingEnabled && property.nightlyRate > 0 && (
                      <p className="text-sm sm:text-base text-foreground/75">
                        From{" "}
                        <span className="font-semibold text-foreground">
                          £{Math.round(property.nightlyRate / 100)}
                        </span>{" "}
                        / night
                      </p>
                    )}

                  </div>
                  <span className="inline-flex items-center rounded-full bg-foreground px-3.5 py-1.75 text-sm font-semibold text-accent transition-transform duration-300 group-hover:translate-x-1">
                    View
                  </span>
                </div>
              </div>
            </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}

