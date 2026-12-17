import Link from "next/link";
import { redirect } from "next/navigation";
import { bookingEnabled } from "@/lib/features";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";

export const metadata = { title: "Booking Confirmed" };

function formatDate(d: Date) {
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
}

export default async function PropertyBookSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ propertySlug: string }>;
  searchParams: Promise<{ bookingId?: string; payment_intent?: string }>;
}) {
  const { propertySlug } = await params;
  if (!bookingEnabled) redirect(`/${propertySlug}`);

  const { bookingId, payment_intent } = await searchParams;

  let booking = bookingId
    ? await prisma.booking.findUnique({
        where: { id: bookingId },
        include: { property: true },
      })
    : null;

  // Webhook-miss fallback: if Stripe says succeeded but booking is still pending, confirm it now
  if (booking && booking.status === "pending") {
    const piId = payment_intent || booking.stripePaymentIntentId;
    try {
      if (process.env.STRIPE_SECRET_KEY && piId) {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
        const pi = await stripe.paymentIntents.retrieve(piId);
        if (pi.status === "succeeded") {
          await prisma.booking.update({ where: { id: bookingId! }, data: { status: "confirmed" } });
          booking = { ...booking, status: "confirmed" };
        }
      }
    } catch {
      // Stripe unavailable — show pending state
    }
  }

  const isConfirmed = booking?.status === "confirmed";
  const propertyName = booking?.property?.name ?? propertySlug;

  return (
    <main id="main-content" className="min-h-screen bg-[--color-accent]/30 flex items-center justify-center px-4">
      <div className="bg-accent rounded-2xl shadow-lg p-10 max-w-md w-full text-center">
        <div
          className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
            isConfirmed ? "bg-[--color-primary]" : "bg-secondary"
          }`}
        >
          <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isConfirmed ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            )}
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-strong mb-3">
          {isConfirmed ? "Booking Confirmed!" : "Payment Received"}
        </h1>
        <p className="text-muted mb-6">
          {isConfirmed
            ? `Thank you for booking ${propertyName}. A confirmation email will be sent to you shortly.`
            : "Your payment was received — confirmation is being processed. Please check back shortly."}
        </p>

        {booking && (
          <div className="bg-surface-soft rounded-lg p-4 text-left text-sm space-y-2 mb-6">
            <div className="flex justify-between">
              <span className="text-muted">Property</span>
              <span className="font-medium">{propertyName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Check-in</span>
              <span className="font-medium">{formatDate(booking.checkIn)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Check-out</span>
              <span className="font-medium">{formatDate(booking.checkOut)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Nights</span>
              <span className="font-medium">{booking.nights}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Total</span>
              <span className="font-medium">£{(booking.totalAmount / 100).toFixed(2)}</span>
            </div>
          </div>
        )}

        <Link
          href={`/${propertySlug}`}
          className="inline-block bg-button text-accent px-6 py-2 rounded-md text-sm font-medium hover:bg-secondary transition-colors"
        >
          Back to {propertyName}
        </Link>
      </div>
    </main>
  );
}
