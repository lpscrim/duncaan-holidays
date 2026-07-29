import { prisma } from "@/lib/prisma";
import { bookingEnabled } from "@/lib/features";
import Link from "next/link";

function formatMoney(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();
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
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            Manage your property content and images
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/sections"
            className="bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Sections
          </Link>
          <Link
            href="/admin/properties"
            className="bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Properties
          </Link>
          {bookingEnabled && (
            <Link
              href="/admin/bookings"
              className="bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
            >
              Bookings
            </Link>
          )}
          <Link
            href="/admin/site-config"
            className="bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Site Settings
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link href="/admin/sections" className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-400 transition-colors">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Sections</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{sectionCount}</p>
        </Link>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Total Images</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{imageCount}</p>
        </div>
        {bookingEnabled && (
          <>
            <Link href="/admin/bookings" className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-400 transition-colors">
              <p className="text-xs text-gray-500 uppercase tracking-wide">Upcoming Bookings</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{upcomingBookings}</p>
            </Link>
            <Link href="/admin/bookings" className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-400 transition-colors">
              <p className="text-xs text-gray-500 uppercase tracking-wide">Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{formatMoney(totalRevenue._sum.totalAmount ?? 0)}</p>
            </Link>
          </>
        )}
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/admin/sections" className="bg-white rounded-lg border border-gray-200 p-6 hover:border-blue-400 hover:shadow-sm transition-all group">
          <div className="text-2xl mb-2">🖼️</div>
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">Manage Sections</h3>
          <p className="text-sm text-gray-500 mt-1">Edit room content, images, and text for each property</p>
        </Link>
        <Link href="/admin/properties" className="bg-white rounded-lg border border-gray-200 p-6 hover:border-blue-400 hover:shadow-sm transition-all group">
          <div className="text-2xl mb-2">🏡</div>
          <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">Properties</h3>
          <p className="text-sm text-gray-500 mt-1">Manage properties, rates, and availability</p>
        </Link>
        {bookingEnabled && (
          <Link href="/admin/bookings" className="bg-white rounded-lg border border-gray-200 p-6 hover:border-blue-400 hover:shadow-sm transition-all group">
            <div className="text-2xl mb-2">📅</div>
            <h3 className="font-semibold text-gray-900 group-hover:text-blue-600">Bookings</h3>
            <p className="text-sm text-gray-500 mt-1">View and manage guest bookings</p>
          </Link>
        )}
      </div>
    </div>
  );
}
