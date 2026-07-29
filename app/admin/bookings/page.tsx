import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { bookingEnabled } from "@/lib/features";
import CancelBookingButton from "@/components/Admin/CancelBookingButton";
import RefreshButton from "@/components/Admin/RefreshButton";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  confirmed: "bg-green-100 text-green-800",
  pending:   "bg-yellow-100 text-yellow-800",
  failed:    "bg-red-100 text-red-800",
  cancelled: "bg-gray-100 text-gray-500",
};

function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatMoney(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

export default async function BookingsPage() {
  if (!bookingEnabled) {
    redirect("/admin");
  }

  const bookings = await prisma.booking.findMany({
    orderBy: { checkIn: "asc" },
    include: { property: { select: { name: true, slug: true } } },
  });

  const now = new Date();
  const upcoming = bookings.filter(
    (b) => b.status === "confirmed" && new Date(b.checkIn) >= now
  );
  const active = bookings.filter(
    (b) =>
      b.status === "confirmed" &&
      new Date(b.checkIn) <= now &&
      new Date(b.checkOut) > now
  );
  const totalRevenue = bookings
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Bookings</h1>
          <p className="text-gray-500 text-sm mt-1">All reservations from direct bookings and channel partners</p>
        </div>
        <RefreshButton />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Total</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{bookings.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Upcoming</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{upcoming.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Active Now</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{active.length}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-xs text-gray-500 uppercase tracking-wide">Revenue</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{formatMoney(totalRevenue)}</p>
        </div>
      </div>

      {/* Table */}
      {bookings.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center text-gray-400">
          No bookings yet.
        </div>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs text-gray-500 uppercase tracking-wide">
                  <th className="px-4 py-3">Guest</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Check-in</th>
                  <th className="px-4 py-3">Check-out</th>
                  <th className="px-4 py-3">Nights</th>
                  <th className="px-4 py-3">Guests</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Fees</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {bookings.map((booking) => {
                  const isChannel = booking.stripePaymentIntentId.startsWith("beds24_");
                  const canCancel = booking.status === "confirmed" || booking.status === "pending";
                  return (
                    <tr key={booking.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{booking.guestName}</p>
                        <p className="text-gray-400 text-xs">{booking.guestEmail}</p>
                        {booking.guestPhone && (
                          <p className="text-gray-400 text-xs">{booking.guestPhone}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-gray-700 text-xs whitespace-nowrap">
                        {booking.property?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {formatDate(booking.checkIn)}
                      </td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {formatDate(booking.checkOut)}
                      </td>
                      <td className="px-4 py-3 text-gray-700">{booking.nights}</td>
                      <td className="px-4 py-3 text-gray-700">{booking.guests}</td>
                      <td className="px-4 py-3 text-gray-700 whitespace-nowrap">
                        {formatMoney(booking.totalAmount)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {isChannel ? (
                          booking.channelFee > 0 ? (
                            <span className="text-xs text-purple-700">
                              Channel {formatMoney(booking.channelFee)}
                            </span>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )
                        ) : (
                          booking.applicationFee > 0 ? (
                            <div className="text-xs space-y-0.5">
                              <p className="text-blue-700">
                                Platform {formatMoney(booking.applicationFee - booking.stripeFee)}
                              </p>
                              <p className="text-gray-500">
                                Stripe ~{formatMoney(booking.stripeFee)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">—</span>
                          )
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${isChannel ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                          {isChannel ? "Channel" : "Direct"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[booking.status] ?? "bg-gray-100 text-gray-500"}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {canCancel && (
                          <CancelBookingButton
                            bookingId={booking.id}
                            guestName={booking.guestName}
                            checkIn={booking.checkIn.toISOString()}
                            totalAmount={booking.totalAmount}
                            isChannel={isChannel}
                            stripePaymentIntentId={booking.stripePaymentIntentId}
                          />
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
