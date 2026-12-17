"use client";
import AnimateMe from "../Animations/AnimateMe";
import { usePathname } from "next/navigation";
import Link from "next/link";

interface PropertyLink {
  slug: string;
  name: string;
}

interface FooterProps {
  siteName?: string;
  contactEmail?: string;
  contactPhone?: string;
  properties?: PropertyLink[];
}

export default function Footer({
  siteName = "Your Property",
  contactEmail = "",
  contactPhone = "",
  properties = [],
}: FooterProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const firstSegment = pathname?.split("/")[1] ?? "";
  const currentProperty = properties.find((p) => p.slug === firstSegment) ?? null;

  return (
    <footer className="relative z-10 w-full bg-foreground text-background pb-6 pt-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-6 items-center">

        {/* Property switcher */}
        {properties.length > 1 && (
          <nav aria-label="Switch property" className="flex flex-col items-center gap-2">
            <div className="flex flex-wrap justify-center gap-3">
              {properties.map((p) => {
                const isCurrent = p.slug === currentProperty?.slug;
                return (
                  <Link
                    key={p.slug}
                    href={`/${p.slug}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`text-sm px-4 py-1.5 rounded-full border transition-colors ${
                      isCurrent
                        ? "border-accent/60 text-accent bg-accent/10 pointer-events-none"
                        : "border-accent/20 text-accent/60 hover:border-accent/60 hover:text-accent"
                    }`}
                  >
                    {p.name}
                  </Link>
                );
              })}
            </div>
          
          </nav>
        )}

        {/* Contact */}
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-8 items-center">
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className="hover:underline transition text-sm sm:text-base"
            >
              {contactEmail}
            </a>
          )}
          {contactEmail && contactPhone && (
            <span className="hidden sm:inline-block text-accent/40">|</span>
          )}
          {contactPhone && (
            <a href={`tel:${contactPhone.replace(/\s/g, "")}`} className="hover:underline transition text-sm sm:text-base">
               {contactPhone}
            </a>
          )}
        </div>
        <Link href="/privacy" className="text-sm transition hover:underline">
          Privacy policy
        </Link>
        <Link
              href={`/admin`}
              className="inline-flex items-center gap-1 font-medium text-accent/70 text-sm transition hover:text-accent"
            >
              Admin
              <span aria-hidden="true">›</span>
            </Link>

        <div className="w-full border-t border-accent/20 pt-4 flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="text-xs sm:text-sm">
            &copy; {new Date().getFullYear()} {siteName}. All rights reserved.
          </p>
          <div className="flex gap-2 items-center">
            <p className="text-xs sm:text-sm">Site by:</p>
            <AnimateMe />
          </div>
        </div>
      </div>
    </footer>
  );
}
