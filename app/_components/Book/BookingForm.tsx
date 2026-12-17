"use client";

import { useState, useEffect, FormEvent } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import type { DateRange } from "react-day-picker";
import BookingCalendar from "./BookingCalendar";
import PaymentForm from "./PaymentForm";
import StayTotal from "./StayTotal";
import Button from "@/_components/UI/Button";
import { formatDateForInput } from "@/lib/ical";
import { quoteStay, type SeasonPricing } from "@/lib/seasonPricing";

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

type Step = "dates" | "details" | "payment";

interface GuestDetails {
  name: string;
  email: string;
  phone: string;
  guests: string;
}

interface BookingFormProps {
  propertySlug: string;
  nightlyRate: number; // effective rate in whole £
  minNights: number;
  seasonPricing?: SeasonPricing;
}

export default function BookingForm({ propertySlug, nightlyRate, minNights, seasonPricing }: BookingFormProps) {
  const [step, setStep] = useState<Step>("dates");
  const [range, setRange] = useState<DateRange | undefined>();
  const [details, setDetails] = useState<GuestDetails>({
    name: "",
    email: "",
    phone: "",
    guests: "2",
  });
  const [blockedRanges, setBlockedRanges] = useState<
    { checkIn: string; checkOut: string }[]
  >([]);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [totalAmount, setTotalAmount] = useState(0);
  const [nights, setNights] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/bookings/${propertySlug}/blocked-dates`)
      .then((r) => r.json())
      .then(setBlockedRanges)
      .catch(() => {});
  }, [propertySlug]);

  const selectedNights =
    range?.from && range?.to
      ? Math.round(
          (range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24)
        )
      : 0;

  const estimatedTotal = selectedNights * nightlyRate;
  const hasUnpricedNights =
    seasonPricing && range?.from && range?.to
      ? quoteStay(range.from, range.to, seasonPricing).unpricedNights > 0
      : false;

  const handleProceedToDetails = () => {
    if (!range?.from || !range?.to || selectedNights < 1) return;
    if (selectedNights < minNights || hasUnpricedNights) return;
    setStep("details");
  };

  const handleProceedToPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!range?.from || !range?.to) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/bookings/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertySlug,
          checkIn: formatDateForInput(range.from),
          checkOut: formatDateForInput(range.to),
          guestName: details.name,
          guestEmail: details.email,
          guestPhone: details.phone,
          guests: details.guests,
        }),
      });

      const data = await res.json() as {
        clientSecret?: string;
        bookingId?: string;
        totalAmount?: number;
        nights?: number;
        error?: string;
      };

      if (!res.ok) throw new Error(data.error ?? "Failed to create booking");

      setClientSecret(data.clientSecret!);
      setBookingId(data.bookingId!);
      setTotalAmount(data.totalAmount!);
      setNights(data.nights!);
      setStep("payment");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const STEP_LABELS: Record<Step, string> = {
    dates: "1. Choose Dates",
    details: "2. Your Details",
    payment: "3. Payment",
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Step indicator */}
      <div className="flex justify-center gap-2 text-sm">
        {(["dates", "details", "payment"] as Step[]).map((s) => (
          <span
            key={s}
            className={`px-4 py-1.5 rounded-full font-medium transition-colors ${
              step === s
                ? "bg-surface-muted text-strong"
                : "bg-button text-accent"
            }`}
          >
            {STEP_LABELS[s]}
          </span>
        ))}
      </div>

      {/* Step 1: Date picker */}
      {step === "dates" && (
        <div className="space-y-8 py-4">
          <BookingCalendar
            selected={range}
            onSelect={setRange}
            blockedRanges={blockedRanges}
            seasonMonths={seasonPricing?.months}
            minNights={minNights}
          />
          { (
            <div className="p-4 bg-accent rounded-lg border border-soft space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted">
                    {selectedNights} night{selectedNights !== 1 ? "s" : ""} ·{" "}
                    {range?.from?.toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                    })}{" "}
                    →{" "}
                    {range?.to?.toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                  {!seasonPricing && (
                    <p className="font-semibold text-strong mt-0.5">
                      £{estimatedTotal.toFixed(2)} estimated total
                    </p>
                  )}
                  {/* rateSource kept for compat — iCal-only now */}
                </div>
                {selectedNights >= minNights && !hasUnpricedNights && (
                  <Button
                    onClick={handleProceedToDetails}
                    className="bg-foreground text-accent text-sm font-medium px-5 py-2.5 rounded-md"
                  >
                    Continue →
                  </Button>
                )}
              </div>
              {seasonPricing && <StayTotal range={range} pricing={seasonPricing} />}
              {selectedNights < minNights && (
                <p className="text-sm text-secondary bg-surface-soft border border-soft rounded-md px-3 py-2">
                  Minimum stay is {minNights} night{minNights !== 1 ? "s" : ""}. Please select{" "}
                  {minNights - selectedNights} more night{minNights - selectedNights !== 1 ? "s" : ""}.
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Step 2: Guest details */}
      {step === "details" && (
        <form onSubmit={handleProceedToPayment} className="space-y-4 py-4">
          <div className="p-4 bg-accent rounded-lg border border-soft space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted mb-1">
                  Full name
                </label>
                <input
                  type="text"
                  required
                  value={details.name}
                  onChange={(e) =>
                    setDetails((d) => ({ ...d, name: e.target.value }))
                  }
                  className="w-full rounded-md border border-strong px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Jane Smith"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={details.email}
                  onChange={(e) =>
                    setDetails((d) => ({ ...d, email: e.target.value }))
                  }
                  className="w-full rounded-md border border-strong px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="jane@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted mb-1">
                  Phone
                </label>
                <input
                  type="tel"
                  value={details.phone}
                  onChange={(e) =>
                    setDetails((d) => ({ ...d, phone: e.target.value }))
                  }
                  className="w-full rounded-md border border-strong px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="+44 7000 000000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-muted mb-1">
                  Number of guests
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  required
                  value={details.guests}
                  onChange={(e) =>
                    setDetails((d) => ({ ...d, guests: e.target.value }))
                  }
                  className="w-full rounded-md border border-strong px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {error && <p className="text-button text-sm">{error}</p>}

          <div className="flex gap-3 py-4">
            <Button
              type="button"
              onClick={() => setStep("dates")}
              className="px-4 py-2.5 text-sm text-muted border border-strong rounded-md bg-accent"
            >
              ← Back
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 justify-center bg-foreground text-accent text-sm font-medium py-2.5 rounded-md disabled:opacity-60"
            >
              {loading ? "Loading..." : "Proceed to Payment →"}
            </Button>
          </div>
        </form>
      )}

      {/* Step 3: Payment */}
      {step === "payment" && clientSecret && (
        <div className="space-y-4">
          <Button
            onClick={() => setStep("details")}
            className="text-sm text-muted border border-soft px-3 py-1.5 rounded-md bg-accent"
          >
            ← Back to details
          </Button>
          <Elements
            stripe={stripePromise}
            options={{ clientSecret, appearance: { theme: "stripe" } }}
          >
            <PaymentForm
              propertySlug={propertySlug}
              bookingId={bookingId!}
              totalAmount={totalAmount}
              nights={nights}
            />
          </Elements>
        </div>
      )}
    </div>
  );
}
