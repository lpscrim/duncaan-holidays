"use client";

import { useState } from "react";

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
  const [openGroup, setOpenGroup] = useState<string | null>(() => featureGroups[0]?.title ?? null);
  const visibleCount = Math.max(1, Math.ceil(featureGroups.length / 2));
  const visibleGroups = featureGroups.slice(0, visibleCount);
  const extraGroups = featureGroups.slice(visibleCount);
  const hasMoreGroups = featureGroups.length > visibleCount;

  if (featureGroups.length === 0 && (!features || features.length === 0)) {
    return null;
  }

  const renderGroup = (group: FeatureGroup) => {
    const isOpen = openGroup === group.title;

    return (
      <div key={group.title} className="bg-background">
        <button
          type="button"
          onClick={() => {
            setOpenGroup((current) => (current === group.title ? null : group.title));
          }}
          className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
          aria-expanded={isOpen}
        >
          <span className="text-lg font-semibold text-foreground sm:text-xl">
            {group.title}
          </span>
          <span className="flex h-8 w-8 items-center justify-center text-xl text-foreground transition-transform">
            {isOpen ? "−" : "+"}
          </span>
        </button>

        <div
          className={`grid transition-all duration-300 ease-out ${
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="border-t border-border bg-secondary/10 px-5 py-4 text-lg leading-relaxed text-foreground/80 sm:px-6">
              <ul className="grid gap-x-8 gap-y-2 md:grid-cols-2">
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
          </div>
        </div>
      </div>
    );
  };

  return (
    <section id="features" className="container mx-auto scroll-mt-32 py-8 xl:py-16 xl:scroll-mt-28">
      <div className="overflow-hidden rounded-sm border border-border bg-background shadow-[0_15px_40px_rgba(15,23,42,0.05)]">
        <div className="border-b border-border px-5 py-5 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground xl:text-3xl">
            What&apos;s included
          </h2>
        </div>

        {featureGroups.length > 0 ? (
          <div>
            <div className="divide-y divide-border">{visibleGroups.map(renderGroup)}</div>

            {hasMoreGroups && (
              <>
                <div
                  id="more-features"
                  inert={!showAll}
                  className={`grid transition-all duration-300 ease-out ${
                    showAll ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="divide-y divide-border border-t border-border">
                      {extraGroups.map(renderGroup)}
                    </div>
                  </div>
                </div>

                <div className="border-t border-border p-4">
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    aria-expanded={showAll}
                    aria-controls="more-features"
                    className="bg-background/60 inline-flex items-center gap-2 rounded-md border border-foreground/30 px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110"
                  >
                    {showAll
                      ? "Show less"
                      : `Show all ${featureGroups.length} categories`}
                  </button>
                </div>
              </>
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
