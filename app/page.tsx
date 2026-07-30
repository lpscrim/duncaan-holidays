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
      <div className="absolute inset-0 z-0 bg-black/15" />
      <div className="relative z-10 mx-auto mb-16 w-full max-w-4xl text-center space-y-6">
        <h1 className="text-5xl font-bold tracking-tight text-gray-900">{siteName}</h1>
        {tagline && <p className="text-xl text-gray-500">{tagline}</p>}
      </div>

      {properties.length === 0 ? (
        <p className="relative z-10 text-sm text-gray-400">No properties available at the moment.</p>
      ) : (
        <div className="relative z-10 flex mx-auto justify-around w-full max-w-5xl flex-wrap ">
          {properties.map((property) => (
            <Link
              key={property.id}
              href={`/${property.slug}`}
              className="group block rounded-xl border border-gray-200 bg-white px-12 py-8 hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-gray-900 group-hover:text-gray-700 transition-colors">
                  {property.name}
                </h2>
                {bookingEnabled && property.nightlyRate > 0 && (
                  <p className="text-gray-500 text-sm">
                    From{" "}
                    <span className="font-semibold text-gray-700">
                      £{Math.round(property.nightlyRate / 100)}
                    </span>{" "}
                    / night
                  </p>
                )}
                <span className="inline-flex items-center gap-1 text-sm font-medium text-gray-800 group-hover:gap-2 transition-all">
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

