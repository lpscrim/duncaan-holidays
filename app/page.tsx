import Link from "next/link";
import { getActiveProperties, getSection, getSiteConfig } from "@/lib/data";
import { CldImage } from "@/_components/UI/CloudinaryImage";
import type { Metadata } from "next";
import {bookingEnabled} from "@/lib/features";
import { getSiteUrl } from "@/app/lib/siteUrl";
import { buildPostalAddress, getPropertyDetails } from "@/lib/propertyDetails";
import { SITE_DESCRIPTION } from "@/lib/siteDescription";

type ActiveProperty = Awaited<ReturnType<typeof getActiveProperties>>[number];

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const siteName = config.site_name || "Dun Caan Holidays";
  const title = `Isle of Skye Holiday Cottages | ${siteName}`;
  const description = SITE_DESCRIPTION;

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
        address: buildPostalAddress(property.slug),
      },
    })),
  };

  return (
    <main id="main-content" className="relative isolate flex min-h-lvh w-full flex-col items-start justify-items-start sm:justify-around px-4 py-24  font-sans">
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
      <div className="relative z-10 mx-auto mb-32 w-full max-w-4xl text-center space-y-6">
        <h1 className="space-y-6">
          <span className="block text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tight text-white">{siteName}</span>{" "}
          <span className="block text-2xl sm:text-3xl xl:text-4xl text-background">
            Holiday cottages on the Isle of Skye
          </span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg leading-relaxed text-background sm:text-xl">
          Stay with Richard and Fiona in one of two self-catering homes between Broadford and Portree.
          Park House in Dunan is a spacious crofter’s cottage for up to six. The Rest in Sconser is a cosy
          annexe for two. Both have wide views of the sea and mountains.
        </p>
      </div>

      {properties.length === 0 ? (
        <p className="relative z-10 text-sm text-subtle">No properties available at the moment.</p>
      ) : (
        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap justify-center gap-16 mt-24 xl:gap-24 xl:mt-8">
          {properties.map((property: ActiveProperty) => {
            const heroImage = heroImageByPropertyId.get(property.id);
            const details = getPropertyDetails(property.slug);
            return (
            <Link
              key={property.id}
              href={`/${property.slug}`}
              className="group relative flex w-full max-w-md xl:max-w-lg flex-col overflow-hidden rounded-sm  bg-accent/70 hover:bg-accent/90 shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_28px_90px_rgba(15,23,42,0.22)]"
            >
              <div className="relative h-54 sm:h-64 w-full overflow-hidden ">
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

              <div className="flex flex-1 flex-col justify-between px-6 py-3 sm:px-7 sm:py-6">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-foreground/60">
                    {property.type === "group" ? "Property group" : "Stay with us"}
                  </p>
                  <h2 className="mt-3 text-2xl sm:text-[2rem] font-semibold tracking-tight text-foreground">
                    {property.name}
                  </h2>
                  {details && (
                    <p className="mt-2 text-sm sm:text-base text-foreground/75">
                      Sleeps {details.sleeps} · {details.area}
                    </p>
                  )}
                  
                </div>
                

                <div className=" flex items-end justify-between gap-3">
                  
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

