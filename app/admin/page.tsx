import { getAllSectionsAdmin } from "@/lib/data";
import { prisma } from "@/lib/prisma";
import SectionCard from "@/components/Admin/SectionCard";
import Link from "next/link";

function formatMoney(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();
  const [sections, imageCount, upcomingBookings, totalRevenue] = await Promise.all([
    getAllSectionsAdmin(),
    prisma.image.count(),
    prisma.booking.count({
      where: { status: "confirmed", checkIn: { gte: now } },
    }),
    prisma.booking.aggregate({
      where: { status: "confirmed" },
      _sum: { totalAmount: true },
    }),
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
            href="/admin/properties"
            className="bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Properties
          </Link>
          <Link
            href="/admin/bookings"
            className="bg-gray-800 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
          >
            Bookings
          </Link>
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
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Sections</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{sections.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Total Images</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{imageCount}</p>
        </div>
        <Link href="/admin/bookings" className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-400 transition-colors">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Upcoming Bookings</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{upcomingBookings}</p>
        </Link>
        <Link href="/admin/bookings" className="bg-white rounded-lg border border-gray-200 p-4 hover:border-gray-400 transition-colors">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatMoney(totalRevenue._sum.totalAmount ?? 0)}</p>
        </Link>
      </div>

      {/* Sections grid */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Sections</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {sections.map((section) => (
            <SectionCard
              key={section.id}
              section={{
                ...section,
                images: section.images.map((img) => ({
                  publicId: img.publicId,
                  alt: img.alt,
                })),
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
