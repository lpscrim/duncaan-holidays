"use client";
import AnimateMe from "../Animations/AnimateMe";
import { usePathname } from "next/navigation";

interface FooterProps {
  siteName?: string;
  contactEmail?: string;
  contactPhone?: string;
}

export default function Footer({
  siteName = "Your Property",
  contactEmail = "",
  contactPhone = "",
}: FooterProps) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <footer className="w-full bg-foreground/90 text-background pb-6 pt-10 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto flex flex-col gap-6 items-center">
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-8 items-center">
          {contactEmail && (
            <a
              href={`mailto:${contactEmail}`}
              className="hover:underline transition text-sm sm:text-base"
            >
              <span className="font-semibold">Email:</span> {contactEmail}
            </a>
          )}
          {contactEmail && contactPhone && (
            <span className="hidden sm:inline-block text-accent/40">|</span>
          )}
          {contactPhone && (
            <a href={`tel:${contactPhone.replace(/\s/g, "")}`} className="hover:underline transition text-sm sm:text-base">
              <span className="font-semibold">Phone:</span> {contactPhone}
            </a>
          )}
        </div>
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
