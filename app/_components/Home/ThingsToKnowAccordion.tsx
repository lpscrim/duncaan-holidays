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
    <section id="things-to-know" className="container mx-auto scroll-mt-32 pb-8 xl:pb-16 xl:scroll-mt-28">
      <div className="rounded-sm border border-border bg-background shadow-[0_15px_40px_rgba(15,23,42,0.05)] overflow-hidden">
        <div className="border-b border-border px-5 py-5 sm:px-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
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
                  <span className="text-base font-semibold text-foreground sm:text-lg">
                    {item.label}
                  </span>
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full border border-border bg-secondary/20 text-lg text-foreground transition-transform ${
                      isOpen ? "rotate-90" : "rotate-0"
                    }`}
                    aria-hidden="true"
                  >
                    &gt;
                  </span>
                </button>

                {isOpen && (
                  <div className="border-t border-border bg-secondary/10 px-5 py-4 text-sm leading-relaxed text-foreground/80 sm:px-6">
                    <div dangerouslySetInnerHTML={{ __html: item.content || "<p>Not yet added.</p>" }} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
