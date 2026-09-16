"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { bookingEnabled } from "@/lib/features";

export default function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();

  const navLinks = [
    { href: "/admin", label: "Dashboard" },
    ...(bookingEnabled ? [{ href: "/admin/bookings", label: "Bookings" }] : []),
    { href: "/", label: "Website" },
  ];

  const handleSignOut = async () => {
    try {
      await signOut({ redirect: false });
    } finally {
      router.push("/admin/login");
      router.refresh();
    }
  };

  return (
    <header className="bg-foreground text-background shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <span className="font-bold text-lg tracking-wide">
              BnB Admin
            </span>
            <nav className="flex gap-2 sm:gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm px-3 py-1.5 rounded transition-colors ${
                    pathname === link.href
                      ? "bg-overlay text-primary underline"
                      : "text-accent hover:text-primary hover:bg-overlay"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="text-sm text-subtle hover:text-accent px-3 py-1.5 rounded hover:bg-overlay transition-colors cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
