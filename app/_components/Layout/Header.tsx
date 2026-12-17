"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ContactButton from "../Contact/ContactButton";
import { EnvelopeIcon } from "@heroicons/react/24/outline";
import { usePathname } from "next/navigation";
import { bookingEnabled } from "@/lib/features";
import type { SeasonPricing } from "@/lib/seasonPricing";

interface PropertyLink {
  slug: string;
  name: string;
  minNights?: number;
  seasonPricing?: SeasonPricing;
}

interface HeaderProps {
  siteName?: string;
  contactPhone?: string;
  properties?: PropertyLink[];
}

export default function Header({
  siteName = "Your Property",
  contactPhone,
  properties = [],
}: HeaderProps) {
  const pathname = usePathname();

  // Detect which property we're currently on (first path segment)
  const firstSegment = pathname?.split("/")[1] ?? "";
  const currentProperty = properties.find((p) => p.slug === firstSegment) ?? null;

  // "Home" = root `/` or the property landing page `/{slug}`
  const isOnHome = pathname === "/" || (currentProperty !== null && pathname === `/${currentProperty.slug}`);

  const [scrolledPast, setScrolledPast] = useState(false);

  const isFixed = !isOnHome || scrolledPast;

  useEffect(() => {
    if (!isOnHome) return;
    const check = () => {
      const hero = document.getElementById("hero");
      setScrolledPast(!hero ? false : window.scrollY >= hero.offsetHeight - 62);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [isOnHome]);

if (pathname === "/" || pathname?.startsWith("/admin")) return null;

  // Nav links: property-scoped when on a property, root-scoped otherwise
  const base = currentProperty ? `/${currentProperty.slug}` : "";
  const homeHref = base || "/";
  const roomsHref = `${base}/rooms`;
  const bookHref  = `${base}/book`;

  const navLinkClass = "hover:brightness-150 rounded-xs pt-1 px-2 transition-all duration-500";

  return (
    <header
      className={`${
        isFixed ? "fixed top-0 bg-foreground" : "absolute bottom-0"
      } left-0 z-200 w-full text-background transition-all duration-300`}
    >
      <nav aria-label="Global" className="bg-foreground/0 mx-auto flex w-full items-center overflow-hidden justify-end px-2 py-4 sm:px-8 max">
        <div className="flex text-background w-full items-center justify-center relative">
          {/* Site/property name (fixed position left) */}
          <div className={`${isFixed ? "opacity-100" : "opacity-0"} flex xl:pl-10 items-center absolute left-4 sm:left-0 gap-x-4 transition-all duration-500`}>
            <h3 className="hidden xl:block mt-1 font-light text-md lg:text-lg text-background font-simplifica text-center tracking-widest">
              {currentProperty?.name ?? siteName}
            </h3>
          </div>
          
          {/* Main nav links */}
          <div className="nav ml-5 xl:ml-12 mt-1 text-base/6 lg:text-lg/6 gap-x-8 xl:gap-x-16 items-center flex">
            <Link href={homeHref} className={navLinkClass}>HOME</Link>
            <Link href={roomsHref} className={navLinkClass}>ROOMS</Link>
            {bookingEnabled ? (
              <Link href={bookHref} className={navLinkClass}>BOOK</Link>
            ) : (
              <ContactButton
                aria-label="Book"
                className={navLinkClass}
                contactPhone={contactPhone}
                propertyName={currentProperty?.name}
                propertySlug={currentProperty?.slug}
                minNights={currentProperty?.minNights}
                seasonPricing={currentProperty?.seasonPricing}
              >
                BOOK
              </ContactButton>
            )}

            <ContactButton
              aria-label="Contact"
              className="block sm:hidden rounded-md shadow-none hover:shadow-none pl-3 pr-2"
              contactPhone={contactPhone}
            >
              <EnvelopeIcon className="size-5 sm:size-6 lg:size-7 mt-0.5" />
            </ContactButton>
          </div>

          {/* Contact button (right) */}
          <div className="hidden sm:flex items-center absolute right-3 sm:right-0 xl:pr-10 mt-2">
            <ContactButton aria-label="Contact" className="rounded-md shadow-none hover:shadow-none" contactPhone={contactPhone}>
              <EnvelopeIcon className="size-5 sm:size-6 lg:size-7" />
            </ContactButton>
          </div>
        </div>
      </nav>
    </header>
  );
}

