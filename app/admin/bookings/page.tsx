import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { bookingEnabled } from "@/lib/features";
import CancelBookingButton from "@/_components/Admin/CancelBookingButton";
import RefreshButton from "@/_components/Admin/RefreshButton";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  confirmed: "bg-surface-soft text-primary",
  pending:   "bg-surface-soft text-secondary",
  failed:    "bg-surface-soft text-button",
  cancelled: "bg-surface-muted text-muted",
};

function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function formatMoney(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

type BookingWithProperty = Prisma.BookingGetPayload<{
  include: {
    property: {
      select: {
        name: true;
        slug: true;
      };
    };
  };
}>;

export default async function BookingsPage() {
  if (!bookingEnabled) {
    redirect("/admin");
  }

  const bookings: BookingWithProperty[] = await prisma.booking.findMany({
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
          <h1 className="text-2xl font-bold text-strong">Bookings</h1>
          <p className="text-muted text-sm mt-1">All reservations from direct bookings and channel partners</p>
        </div>
        <RefreshButton />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-accent rounded-lg border border-soft p-4">
          <p className="text-xs text-muted uppercase tracking-wide">Total</p>
          <p className="text-2xl font-bold text-strong mt-1">{bookings.length}</p>
        </div>
        <div className="bg-accent rounded-lg border border-soft p-4">
          <p className="text-xs text-muted uppercase tracking-wide">Upcoming</p>
          <p className="text-2xl font-bold text-primary mt-1">{upcoming.length}</p>
        </div>
        <div className="bg-accent rounded-lg border border-soft p-4">
          <p className="text-xs text-muted uppercase tracking-wide">Active Now</p>
          <p className="text-2xl font-bold text-secondary mt-1">{active.length}</p>
        </div>
        <div className="bg-accent rounded-lg border border-soft p-4">
          <p className="text-xs text-muted uppercase tracking-wide">Revenue</p>
          <p className="text-2xl font-bold text-strong mt-1">{formatMoney(totalRevenue)}</p>
        </div>
      </div>

      {/* Table */}
      {bookings.length === 0 ? (
        <div className="bg-accent rounded-lg border border-soft p-12 text-center text-subtle">
          No bookings yet.
        </div>
      ) : (
        <div className="bg-accent rounded-lg border border-soft overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-soft bg-surface-soft text-left text-xs text-muted uppercase tracking-wide">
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
              <tbody className="divide-y divide-soft">
                {bookings.map((booking) => {
                  const isChannel = booking.stripePaymentIntentId.startsWith("beds24_");
                  const canCancel = booking.status === "confirmed" || booking.status === "pending";
                  return (
                    <tr key={booking.id} className="hover:bg-surface-soft transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-strong">{booking.guestName}</p>
                        <p className="text-subtle text-xs">{booking.guestEmail}</p>
                        {booking.guestPhone && (
                          <p className="text-subtle text-xs">{booking.guestPhone}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted text-xs whitespace-nowrap">
                        {booking.property?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {formatDate(booking.checkIn)}
                      </td>
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {formatDate(booking.checkOut)}
                      </td>
                      <td className="px-4 py-3 text-muted">{booking.nights}</td>
                      <td className="px-4 py-3 text-muted">{booking.guests}</td>
                      <td className="px-4 py-3 text-muted whitespace-nowrap">
                        {formatMoney(booking.totalAmount)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {isChannel ? (
                          booking.channelFee > 0 ? (
                            <span className="text-xs text-secondary">
                              Channel {formatMoney(booking.channelFee)}
                            </span>
                          ) : (
                            <span className="text-xs text-subtle">—</span>
                          )
                        ) : (
                          booking.applicationFee > 0 ? (
                            <div className="text-xs space-y-0.5">
                              <p className="text-secondary">
                                Platform {formatMoney(booking.applicationFee - booking.stripeFee)}
                              </p>
                              <p className="text-muted">
                                Stripe ~{formatMoney(booking.stripeFee)}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-subtle">—</span>
                          )
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${isChannel ? "bg-surface-soft text-secondary" : "bg-surface-soft text-secondary"}`}>
                          {isChannel ? "Channel" : "Direct"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_STYLES[booking.status] ?? "bg-surface-muted text-muted"}`}>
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
