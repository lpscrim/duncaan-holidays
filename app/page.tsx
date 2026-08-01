import Link from "next/link";
import { getActiveProperties, getSiteConfig } from "@/lib/data";
import type { Metadata } from "next";
import {bookingEnabled} from "@/lib/features";
import Image from "next/image";
import storrImage from "./storr.jpg";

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

  const siteName = config.site_name || "Skye House Retreats";
  const tagline = config.site_tagline || "";

  return (
    <main className="relative isolate flex min-h-svh w-full flex-col items-center justify-center px-4 py-24 font-sans">
      <Image
        src={storrImage}
        alt="Storr landscape"
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 z-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 z-0 bg-overlay" />
      <div className="relative z-10 mx-auto mb-26 w-full max-w-4xl text-center space-y-6">
        <h1 className="text-6xl font-bold tracking-tight text-background">{siteName}</h1>
        {tagline && <p className="text-xl text-background/80">{tagline}</p>}
      </div>

      {properties.length === 0 ? (
        <p className="relative z-10 text-sm text-subtle">No properties available at the moment.</p>
      ) : (
        <div className="relative z-10 flex mx-auto justify-around w-full max-w-5xl flex-wrap ">
          {properties.map((property) => (
            <Link
              key={property.id}
              href={`/${property.slug}`}
              className="group block rounded-xl border-2 border-foreground bg-foreground/65 hover:bg-foreground/85 px-12 py-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-2">
                <h2 className="text-xl font-bold text-background min-w-26 transition-colors">
                  {property.name}
                </h2>
                {bookingEnabled && property.nightlyRate > 0 && (
                  <p className="text-background/80 text-sm">
                    From{" "}
                    <span className="font-semibold text-background/80">
                      £{Math.round(property.nightlyRate / 100)}
                    </span>{" "}
                    / night
                  </p>
                )}
                <span className="inline-flex items-center gap-1 text-sm font-medium text-background/90 group-hover:gap-2 transition-all">
                  {property.type === "group" ? "View rooms" : "View & book"}
                  <span>→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

