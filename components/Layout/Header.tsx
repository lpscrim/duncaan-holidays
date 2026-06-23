"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ContactButton from "../Contact/ContactButton";
import { EnvelopeIcon, ChevronDownIcon } from "@heroicons/react/24/outline";
import { usePathname } from "next/navigation";

interface PropertyLink {
  slug: string;
  name: string;
}

interface HeaderProps {
  siteName?: string;
  siteTagline?: string;
  contactPhone?: string;
  properties?: PropertyLink[];
}

export default function Header({
  siteName = "Your Property",
  siteTagline = "",
  contactPhone,
  properties = [],
}: HeaderProps) {
  const pathname = usePathname();

  // Detect which property we're currently on (first path segment)
  const firstSegment = pathname?.split("/")[1] ?? "";
  const currentProperty = properties.find((p) => p.slug === firstSegment) ?? null;
  const otherProperties = properties.filter((p) => p.slug !== firstSegment);

  // "Home" = root `/` or the property landing page `/{slug}`
  const isOnHome = pathname === "/" || (currentProperty !== null && pathname === `/${currentProperty.slug}`);

  const [scrolledPast, setScrolledPast] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close dropdown on route change
  useEffect(() => { setDropdownOpen(false); }, [pathname]);

  if (pathname?.startsWith("/admin")) return null;

  // Nav links: property-scoped when on a property, root-scoped otherwise
  const base = currentProperty ? `/${currentProperty.slug}` : "";
  const homeHref = base || "/";
  const roomsHref = `${base}/rooms`;
  const bookHref  = `${base}/book`;

  const navLinkClass = "hover:brightness-150 rounded-xs pt-1 px-2 transition-all duration-500";

  return (
    <header
      className={`${
        isFixed ? "fixed top-0 bg-foreground/80" : "absolute bottom-0"
      } left-0 z-200 w-full text-background transition-all duration-300`}
    >
      <div className={`${isFixed ? "hidden" : "block"} w-full bg-foreground/75 pt-8 pb-4 pointer-events-none`}>
        <div id="title" className="text-4xl md:text-5xl lg:text-6xl tracking-wider text-center text-background">
          {currentProperty?.name ?? siteName}
        </div>
        <div id="subtitle" className="text-center mt-3 text-base/6 md:text-lg/6 lg:text-xl/6 text-accent/70 italic">
          {siteTagline}
        </div>
      </div>

      <nav aria-label="Global" className="bg-foreground/75 mx-auto flex w-full items-center overflow-hidden justify-end px-2 py-4 sm:px-8 max">
        <div className="flex text-accent w-full items-center justify-center relative">
          {/* Site/property name (fixed position left) */}
          <div className={`${isFixed ? "opacity-100" : "opacity-0"} flex xl:pl-10 items-center absolute left-4 sm:left-0 gap-x-4 transition-all duration-500`}>
            <div className="hidden xl:block mt-1 font-light text-md lg:text-lg text-accent font-simplifica text-center tracking-widest">
              {currentProperty?.name ?? siteName}
            </div>
          </div>

          {/* Main nav links */}
          <div className="nav ml-5 xl:ml-12 mt-1 text-base/6 lg:text-lg/6 gap-x-8 xl:gap-x-16 items-center flex">
            <Link href={homeHref} className={navLinkClass}>HOME</Link>
            <Link href={roomsHref} className={navLinkClass}>ROOMS</Link>
            <Link href={bookHref} className={navLinkClass}>BOOK</Link>

            {/* Property switcher dropdown */}
            {properties.length > 1 && (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className={`${navLinkClass} flex items-center gap-1 cursor-pointer`}
                  aria-haspopup="true"
                  aria-expanded={dropdownOpen}
                >
                  PROPERTIES
                  <ChevronDownIcon className={`w-3.5 h-3.5 transition-transform ${dropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-48 bg-foreground/95 border border-accent/20 rounded-md shadow-lg py-1 z-50">
                    {properties.map((p) => (
                      <Link
                        key={p.slug}
                        href={`/${p.slug}`}
                        className={`block px-4 py-2.5 text-sm tracking-wide transition-colors ${
                          p.slug === currentProperty?.slug
                            ? "text-accent font-semibold"
                            : "text-background/80 hover:text-accent hover:bg-white/5"
                        }`}
                      >
                        {p.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            <ContactButton
              aria-label="Contact"
              className="block sm:hidden rounded-md shadow-none hover:shadow-none pl-3 pr-2"
              contactPhone={contactPhone}
            >
              <EnvelopeIcon className="size-5 sm:size-6 lg:size-7" />
            </ContactButton>
          </div>

          {/* Contact button (right) */}
          <div className="hidden sm:flex items-center absolute right-3 sm:right-0 xl:pr-10 mt-0.5">
            <ContactButton aria-label="Contact" className="rounded-md shadow-none hover:shadow-none" contactPhone={contactPhone}>
              <EnvelopeIcon className="size-5 sm:size-6 lg:size-7" />
            </ContactButton>
          </div>
        </div>
      </nav>
    </header>
  );
}


interface HeaderProps {
  siteName?: string;
  siteTagline?: string;
  contactPhone?: string;
}

export default function Header({ siteName = "Your Property", siteTagline = "", contactPhone }: HeaderProps) {
  const pathname = usePathname();
  const isOnHome = pathname === "/";

  // scrolledPast: true when scrolled past the hero on the home page
  const [scrolledPast, setScrolledPast] = useState(false);

  // non-home pages are always fixed; home page depends on scroll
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

  if (pathname?.startsWith("/admin")) return null;


  return (
    <header
      className={`${
        isFixed ? "fixed top-0 bg-foreground/80" : "absolute bottom-0"
      } left-0 z-200 w-full text-background transition-all duration-300`}
    >
      <div
        className={`${
          isFixed
            ? "hidden"
            : "block"
        } w-full bg-foreground/75 pt-8 pb-4 pointer-events-none`}
      >
        <div
          id="title"
          className="text-4xl md:text-5xl lg:text-6xl tracking-wider text-center text-background "
        >
          {siteName}
        </div>
        <div id="subtitle" className="text-center mt-3 text-base/6 md:text-lg/6 lg:text-xl/6 text-accent/70 italic">
          {siteTagline}
        </div>
      </div>
      <nav
        aria-label="Global"
        className="bg-foreground/75 mx-auto flex w-full items-center overflow-hidden justify-end px-2 py-4 sm:px-8 max"
      >
        <div
          className={`flex text-accent w-full items-center justify-center  relative`}
        >
          <div
            className={`${
              isFixed ? "opacity-100" : "opacity-0"
            } flex xl:pl-10 items-center absolute left-4 sm:left-0 gap-x-4 transition-all duration-500`}
          >
            <div className="hidden xl:block mt-1 font-light text-md lg:text-lg text-accent font-simplifica text-center tracking-widest">
              {siteName}
            </div>

          </div>
          <div className="nav ml-5 xl:ml-12 mt-1 text-base/6 lg:text-lg/6 gap-x-8 xl:gap-x-16 items-center flex">
            <Link
              href="/"
              className="hover:brightness-150 rounded-xs pt-1 px-2 transition-all duration-500"
            >
              HOME
            </Link>
            <Link
              href="/rooms"
              className="hover:brightness-150 rounded-xs pt-1 px-2 transition-all duration-500"
            >
              ROOMS
            </Link>
            <Link
              href="/book"
              className="hover:brightness-150 rounded-xs pt-1 px-2 transition-all duration-500"
            >
              BOOK
            </Link>
            <ContactButton aria-label="Contact" className="block sm:hidden rounded-md shadow-none hover:shadow-none pl-3 pr-2" contactPhone={contactPhone}>
              <EnvelopeIcon className="size-5 sm:size-6 lg:size-7" />
            </ContactButton>
          </div>
          <div className="hidden sm:flex items-center absolute right-3 sm:right-0 xl:pr-10 mt-0.5">
            <ContactButton aria-label="Contact" className="rounded-md shadow-none hover:shadow-none" contactPhone={contactPhone}>
              <EnvelopeIcon className="size-5 sm:size-6 lg:size-7" />
            </ContactButton>
          </div>
        </div>
      </nav>
    </header>
  );
}
