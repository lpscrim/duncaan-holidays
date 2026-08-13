import Link from "next/link";
import { getActiveProperties, getSiteConfig } from "@/lib/data";
import type { Metadata } from "next";
import {bookingEnabled} from "@/lib/features";
import Image from "next/image";
import storrImage from "./storr.jpg";

type ActiveProperty = Awaited<ReturnType<typeof getActiveProperties>>[number];

export async function generateMetadata(): Promise<Metadata> {
  const config = await getSiteConfig();
  const siteName = config.site_name || "Skye House Retreats";
  return {
    title: siteName,
    description: config.meta_description || "",
  };
}

export default async function Home() {
  const [properties, config] = await Promise.all([
    getActiveProperties(),
    getSiteConfig(),
  ]);

  const siteName = config.site_name || "Skye Retreats";
  const tagline = config.site_tagline || "";

  return (
    <main className="relative isolate flex min-h-svh w-full flex-col items-center justify-around px-4 py-48 font-sans">
      <Image
        src={storrImage}
        alt="Storr landscape"
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 z-0 bg-overlay" />
      <div className="relative z-10 mx-auto mb-32 xl:mb-64 w-full max-w-4xl text-center space-y-6">
        <h1 className="text-5xl sm:text-6xl xl:text-7xl font-bold tracking-tight text-background">{siteName}</h1>
        {tagline && <p className="text-xl sm:text-2xl xl:text-3xl text-background/80">{tagline}</p>}
      </div>

      {properties.length === 0 ? (
        <p className="relative z-10 text-sm text-subtle">No properties available at the moment.</p>
      ) : (
        <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-wrap justify-center gap-8 xl:gap-16">
          {properties.map((property: ActiveProperty) => (
            <Link
              key={property.id}
              href={`/${property.slug}`}
              className="group relative flex min-h-40 w-full max-w-70 flex-col justify-between overflow-hidden rounded-md border border-white/20 bg-accent/70 hover:bg-accent/90 px-6 py-7 shadow-[0_20px_60px_rgba(15,23,42,0.18)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_80px_rgba(15,23,42,0.24)]"
            >
              <div className="relative">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-foreground/60">
                  {property.type === "group" ? "Property group" : "Stay with us"}
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                  {property.name}
                </h2>
              </div>

              <div className="relative mt-6 flex items-end justify-between gap-3">
                <div className="space-y-1">
                  {bookingEnabled && property.nightlyRate > 0 && (
                    <p className="text-sm text-foreground/70">
                      From{" "}
                      <span className="font-semibold text-foreground">
                        £{Math.round(property.nightlyRate / 100)}
                      </span>{" "}
                      / night
                    </p>
                  )}

                </div>
                <span className="inline-flex items-center rounded-full bg-foreground px-3 py-1.5 text-sm font-semibold text-accent transition-transform duration-300 group-hover:translate-x-1">
                  View
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

