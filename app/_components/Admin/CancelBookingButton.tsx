"use client";

import { useState, useTransition } from "react";
import { cancelBooking } from "@/app/admin/bookings/actions";

type Props = {
  bookingId: string;
  guestName: string;
  checkIn: string;     // ISO string
  totalAmount: number; // pence
  isChannel: boolean;
  stripePaymentIntentId: string;
};

export default function CancelBookingButton({
  bookingId,
  guestName,
  checkIn,
  totalAmount,
  isChannel,
  stripePaymentIntentId,
}: Props) {
  const [open, setOpen] = useState(false);
  const [refundPct, setRefundPct] = useState(100);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [daysUntilCheckIn, setDaysUntilCheckIn] = useState<number | null>(null);

  const withinTenDays =
    daysUntilCheckIn !== null && daysUntilCheckIn >= 0 && daysUntilCheckIn <= 10;
  const refundAmount = Math.round((totalAmount * refundPct) / 100);
  const fmt = (p: number) => `£${(p / 100).toFixed(2)}`;

  function handleOpen() {
    const days = Math.ceil(
      (new Date(checkIn).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    setError(null);
    setRefundPct(100);
    setDaysUntilCheckIn(days);
    setOpen(true);
  }

  function handleConfirm() {
    setError(null);
    startTransition(async () => {
      const result = await cancelBooking(
        bookingId,
        isChannel ? 0 : refundPct
      );
      if (result?.error) {
        setError(result.error);
      } else {
        setOpen(false);
      }
    });
  }

  return (
    <>
      <button
        onClick={handleOpen}
        className="text-xs text-button hover:text-button hover:underline cursor-pointer"
      >
        Cancel
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay">
          <div className="bg-accent rounded-xl shadow-xl w-full max-w-md p-6 space-y-4">
            {/* Header */}
            <div>
              <h2 className="text-lg font-semibold text-strong">Cancel booking</h2>
              <p className="text-sm text-muted mt-0.5">{guestName}</p>
            </div>

            {/* Within 10 days warning */}
            {withinTenDays && (
              <div className="bg-surface-soft border border-soft rounded-lg px-4 py-3 text-sm text-secondary">
                ⚠️ Check-in is {daysUntilCheckIn === 0 ? "today" : `in ${daysUntilCheckIn} day${daysUntilCheckIn === 1 ? "" : "s"}`}. Are you sure you want to cancel?
              </div>
            )}

            {/* Channel notice */}
            {isChannel && (
              <div className="bg-surface-soft border border-soft rounded-lg px-4 py-3 text-sm text-secondary">
                This is a <strong>channel booking</strong> (Airbnb / Booking.com). Cancelling here only updates this system — you must also cancel it directly on the channel or in Beds24.
              </div>
            )}

            {/* Refund selector — direct bookings only */}
            {!isChannel && stripePaymentIntentId && !stripePaymentIntentId.startsWith("beds24_") && (
              <div className="space-y-2">
                <label className="block text-sm font-medium text-muted">
                  Refund amount
                </label>
                <div className="flex gap-2 flex-wrap">
                  {[0, 25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => setRefundPct(pct)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium border transition-colors cursor-pointer ${
                        refundPct === pct
                          ? "bg-button text-accent border-strong"
                          : "bg-accent text-muted border-strong hover:border-strong"
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted">
                  {refundPct === 0
                    ? "No refund will be issued."
                    : `${fmt(refundAmount)} will be refunded to the guest's card.`}
                </p>
              </div>
            )}

            {error && (
              <p className="text-sm text-button bg-surface-soft border border-soft rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-2">
              <button
                onClick={() => setOpen(false)}
                disabled={isPending}
                className="px-4 py-2 text-sm rounded-md border border-strong text-muted hover:bg-surface-soft cursor-pointer disabled:opacity-50"
              >
                Keep booking
              </button>
              <button
                onClick={handleConfirm}
                disabled={isPending}
                className="px-4 py-2 text-sm rounded-md bg-button text-accent hover:bg-button cursor-pointer disabled:opacity-50"
              >
                {isPending ? "Cancelling…" : "Confirm cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
