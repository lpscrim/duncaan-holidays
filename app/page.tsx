import Link from "next/link";
import { getActiveProperties, getSiteConfig } from "@/lib/data";
import type { Metadata } from "next";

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
    <main className="flex min-h-svh w-full flex-col items-center justify-center px-4 py-24 font-sans bg-[--color-accent]/20">
      <div className="max-w-4xl w-full mx-auto text-center space-y-6 mb-16">
        <h1 className="text-5xl font-bold tracking-tight text-gray-900">{siteName}</h1>
        {tagline && <p className="text-xl text-gray-500">{tagline}</p>}
      </div>

      {properties.length === 0 ? (
        <p className="text-gray-400 text-sm">No properties available at the moment.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl w-full mx-auto">
          {properties.map((property) => (
            <Link
              key={property.id}
              href={`/${property.slug}`}
              className="group block rounded-xl border border-gray-200 bg-white p-8 hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <h2 className="text-xl font-bold text-gray-900 group-hover:text-gray-700 transition-colors">
                  {property.name}
                </h2>
                {property.nightlyRate > 0 && (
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

