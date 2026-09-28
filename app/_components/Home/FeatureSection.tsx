"use client";

import { useState } from "react";
import Link from "next/link";

type FeatureGroup = {
  title: string;
  items: string[];
};

type FeatureItem = {
  label: string;
};

export default function FeatureSection({
  groups,
  features,
}: {
  groups?: FeatureGroup[];
  features?: FeatureItem[];
}) {
  const [showAll, setShowAll] = useState(false);
  const featureGroups = groups && groups.length > 0 ? groups : [];
  const visibleCount = Math.max(1, Math.ceil(featureGroups.length / 2));
  const visibleGroups = showAll
    ? featureGroups
    : featureGroups.slice(0, visibleCount);
  const hasMoreGroups = featureGroups.length > visibleCount;

  if (featureGroups.length === 0 && (!features || features.length === 0)) {
    return null;
  }

  return (
    <section id="features" className="container mx-auto px-4 py-8 lg:py-16">
      <div className="rounded-lg  bg-secondary/40 px-4 py-8 shadow-[0_15px_40px_rgba(15,23,42,0.04)] md:px-8 lg:px-10">
        <h3 className="mb-8 text-2xl font-semibold tracking-tight text-foreground xl:text-3xl">
          What&apos;s included
        </h3>

        {featureGroups.length > 0 ? (
          <div className="space-y-3">
            {visibleGroups.map((group) => (
              <details
                key={group.title}
                className="group overflow-hidden rounded-md border border-border bg-background/80"
                open={group.title === "Bathroom"}
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-left">
                  <span className="text-xl font-semibold text-foreground">
                    {group.title}
                  </span>
                  <span className="relative grid h-5 w-5 place-items-center text-lg text-foreground/70">
                    <span className="absolute group-open:hidden">+</span>
                    <span className="absolute hidden group-open:inline">−</span>
                  </span>{" "}
                </summary>
                <div className="border-t border-border px-4 py-3">
                  <ul className="space-y-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-lg text-foreground/80"
                      >
                        <span className="mt-3 h-1.5 w-1.5 rounded-full bg-foreground/70" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </details>
            ))}

            {(hasMoreGroups || showAll) && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="mt-2 bg-background/60 inline-flex items-center gap-2 rounded-md border border-foreground/30 px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110"
              >
                {showAll
                  ? "Show less"
                  : `Show all ${featureGroups.length} categories`}
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {features?.map((feature, i) => (
              <div
                key={i}
                className="flex items-start gap-3 rounded-md border border-border bg-secondary/10 px-4 py-3"
              >
                <svg
                  className="mt-0.5 h-5 w-5 shrink-0 text-foreground"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 111.414-1.414L8.5 11.086l6.793-6.793a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="text-base text-foreground/80">
                  {feature.label}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
