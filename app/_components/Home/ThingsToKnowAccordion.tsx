"use client";

import { useState } from "react";

export type ThingsToKnowItem = {
  key: string;
  label: string;
  content: string;
};

export default function ThingsToKnowAccordion({ items }: { items: ThingsToKnowItem[] }) {
  const [openKey, setOpenKey] = useState<string | null>(items[0]?.key ?? null);

  return (
    <section id="things-to-know" className="container mx-auto scroll-mt-32 py-8 xl:py-16 xl:scroll-mt-28">
      <div className="rounded-sm border border-border bg-background shadow-[0_15px_40px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="border-b border-border px-5 py-5 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground xl:text-3xl">
            Things to know
          </h2>
        </div>

        <div className="divide-y divide-border">
          {items.map((item) => {
            const isOpen = openKey === item.key;

            return (
              <div key={item.key} className="bg-background">
                <button
                  type="button"
                  onClick={() => setOpenKey(isOpen ? null : item.key)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
                  aria-expanded={isOpen}
                >
                  <span className="text-lg font-semibold text-foreground sm:text-xl">
                    {item.label}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center  text-xl text-foreground transition-transform`}
                    aria-hidden="true"
                  >
                     {isOpen ? "-" : "+"}
                  </span>
                </button>

                <div
                  className={`grid transition-all duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-border bg-secondary/10 px-5 py-4 text-lg leading-relaxed text-foreground/80 sm:px-6">
                      <div dangerouslySetInnerHTML={{ __html: item.content || "<p>Not yet added.</p>" }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
