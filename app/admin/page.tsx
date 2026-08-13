import { prisma } from "@/lib/prisma";
import { bookingEnabled } from "@/lib/features";
import Link from "next/link";

function formatMoney(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();/* trigger deploy */
  const [sectionCount, imageCount, upcomingBookings, totalRevenue] = await Promise.all([
    prisma.section.count(),
    prisma.image.count(),
    bookingEnabled
      ? prisma.booking.count({ where: { status: "confirmed", checkIn: { gte: now } } })
      : Promise.resolve(0),
    bookingEnabled
      ? prisma.booking.aggregate({ where: { status: "confirmed" }, _sum: { totalAmount: true } })
      : Promise.resolve({ _sum: { totalAmount: 0 } }),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-strong">Dashboard</h1>
          <p className="text-muted text-sm mt-1">
            
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/sections"
            className="bg-foreground text-accent text-sm font-medium px-4 py-2 rounded-md hover:bg-foreground/80 transition-colors"
          >
            Sections
          </Link>
          <Link
            href="/admin/properties"
            className="bg-foreground text-accent text-sm font-medium px-4 py-2 rounded-md hover:bg-foreground/80 transition-colors"
          >
            Properties
          </Link>
          {bookingEnabled && (
            <Link
              href="/admin/bookings"
              className="bg-foreground text-accent text-sm font-medium px-4 py-2 rounded-md hover:bg-foreground/80 transition-colors"
            >
              Bookings
            </Link>
          )}
          <Link
            href="/admin/site-config"
            className="bg-foreground text-accent text-sm font-medium px-4 py-2 rounded-md hover:bg-foreground/80 transition-colors"
          >
            Site Settings
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/admin/sections" className="bg-accent rounded-lg border border-soft p-4 hover:border-strong transition-colors">
          <p className="text-xs text-muted uppercase tracking-wide">Sections</p>
          <p className="text-2xl font-bold text-strong mt-1">{sectionCount}</p>
        </Link>
        <div className="bg-accent rounded-lg border border-soft p-4">
          <p className="text-xs text-muted uppercase tracking-wide">Total Images</p>
          <p className="text-2xl font-bold text-strong mt-1">{imageCount}</p>
        </div>
        {bookingEnabled && (
          <>
            <Link href="/admin/bookings" className="bg-accent rounded-lg border border-soft p-4 hover:border-strong transition-colors">
              <p className="text-xs text-muted uppercase tracking-wide">Upcoming Bookings</p>
              <p className="text-2xl font-bold text-primary mt-1">{upcomingBookings}</p>
            </Link>
            <Link href="/admin/bookings" className="bg-accent rounded-lg border border-soft p-4 hover:border-strong transition-colors">
              <p className="text-xs text-muted uppercase tracking-wide">Revenue</p>
              <p className="text-2xl font-bold text-strong mt-1">{formatMoney(totalRevenue._sum.totalAmount ?? 0)}</p>
            </Link>
          </>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/admin/sections" className="bg-accent rounded-lg border border-soft p-6 hover:border-strong hover:shadow-sm transition-all group">
          <div className="text-2xl mb-2">🖼️</div>
          <h3 className="font-semibold text-strong group-hover:text-foreground/90">Manage Sections</h3>
          <p className="text-sm text-muted mt-1">Edit room content, images, and text for each property</p>
        </Link>
        <Link href="/admin/properties" className="bg-accent rounded-lg border border-soft p-6 hover:border-strong hover:shadow-sm transition-all group">
          <div className="text-2xl mb-2">🏡</div>
          <h3 className="font-semibold text-strong group-hover:text-foreground/90">Properties</h3>
          <p className="text-sm text-muted mt-1">Manage properties, rates, and availability</p>
        </Link>
        {bookingEnabled && (
          <Link href="/admin/bookings" className="bg-accent rounded-lg border border-soft p-6 hover:border-strong hover:shadow-sm transition-all group">
            <div className="text-2xl mb-2">📅</div>
            <h3 className="font-semibold text-strong group-hover:text-foreground/90">Bookings</h3>
            <p className="text-sm text-muted mt-1">View and manage guest bookings</p>
          </Link>
        )}
      </div>
    </div>
  );
}
