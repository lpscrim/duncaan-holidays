"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { DateRange } from "react-day-picker";
import ContactButton from "@/_components/Contact/ContactButton";
import PrivacyNote from "@/_components/Contact/PrivacyNote";
import BookingCalendar from "@/_components/Book/BookingCalendar";
import SeasonRates from "@/_components/Book/SeasonRates";
import StayTotal from "@/_components/Book/StayTotal";
import type { SeasonPricing } from "@/lib/seasonPricing";
import { formatDateForInput } from "@/lib/ical";
import { useBlockedDates } from "@/lib/useBlockedDates";

type BookSectionProps = {
  propertyName?: string;
  propertySlug?: string;
  bookingDescription?: string | null;
  bookingEnabled: boolean;
  contactPhone?: string | null;
  minNights?: number;
  seasonPricing?: SeasonPricing;
};

export default function BookSection({
  propertyName,
  propertySlug,
  bookingDescription,
  bookingEnabled,
  contactPhone,
  minNights = 1,
  seasonPricing,
}: BookSectionProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [range, setRange] = useState<DateRange | undefined>();
  const { blockedRanges, status: availabilityStatus, reload: reloadAvailability } = useBlockedDates(propertySlug);
  const selectedNights =
    range?.from && range?.to
      ? Math.round((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24))
      : 0;
  const minNightsMet = !propertyName || !range?.from || !range?.to || selectedNights >= minNights;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!range?.from || !range?.to) {
      setSubmitMessage("Please select your check-in and check-out dates.");
      return;
    }
    if (propertyName && selectedNights < minNights) {
      setSubmitMessage(
        `Please select at least ${minNights} night${minNights !== 1 ? "s" : ""} for ${propertyName}.`
      );
      return;
    }
    setIsSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const payload: Record<string, string> = {};
      formData.forEach((value, key) => {
        if (typeof value === "string") payload[key] = value;
      });

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 409) {
        setSubmitMessage("Sorry, those dates have just been taken. Please choose different dates.");
        setRange(undefined);
        reloadAvailability();
        return;
      }

      if (!response.ok) throw new Error("Form submission failed");

      setSubmitMessage("Thank you! Your message has been sent.");
      form.reset();
      setRange(undefined);
    } catch (error) {
      console.error(error);
      setSubmitMessage("Sorry, there was an error sending your message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="book" className="container mx-auto py-32 xl:py-56">
      <div className="relative isolate overflow-hidden rounded-sm border border-border bg-secondary/30 shadow-[0_25px_80px_rgba(15,23,42,0.12)]">
        <div className="absolute inset-0">
          <Image
            src={"/sconser.webp"}
            unoptimized
            alt={"Sconser view image"}
            fill
            loading="lazy"
            sizes="(max-width: 1024px) 100vw, 1200px"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/85 via-foreground/60 to-foreground/30" />

        <div className="relative z-10 grid min-h-[75svh] items-center gap-8 px-5 py-8 lg:py-16 md:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-12">
          <div className="max-w-xl text-background">
            <p className="mb-4 inline-flex py-1 text-xs font-semibold uppercase tracking-[0.5em]">
              Booking
            </p>
            <h2 className="text-4xl font-bold tracking-tight md:text-5xl xl:text-6xl">
              {propertyName || "Stay with us"}
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-background/80 md:text-lg">
              {bookingDescription ||
                "We take bookings by enquiry. Share your preferred dates and we’ll confirm availability."}
            </p>
            {seasonPricing && (
              <SeasonRates pricing={seasonPricing} className="mt-8 max-w-md text-background" />
            )}
          </div>

          <div className="lg:justify-self-end mx-8 sm:mx-0">
            <div className="hidden w-full max-w-xl rounded-sm border border-white/20 bg-surface/95 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.25)] backdrop-blur-sm md:p-6 lg:block">
              <div className="mb-5 flex items-baseline justify-between gap-3">
                <div>
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-foreground/60">
                    {propertyName || "Property"}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                    Enquire about your stay
                  </h3>
                </div>
              </div>

              <form className="space-y-4" onSubmit={handleSubmit}>
                <input type="hidden" name="form-type" value="Booking enquiry" />
                <input type="hidden" name="property" value={propertyName ?? ""} />
                <input type="hidden" name="property-slug" value={propertySlug ?? ""} />
                <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/60">
                  Bookings by enquiry
                </p>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-foreground/80">
                    <span className="mb-2 block font-medium">First name</span>
                    <input
                      type="text"
                      name="first-name"
                      required
                      disabled={isSubmitting}
                      className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 disabled:opacity-50"
                      placeholder="First name"
                    />
                  </label>

                  <label className="block text-sm text-foreground/80">
                    <span className="mb-2 block font-medium">Last name</span>
                    <input
                      type="text"
                      name="last-name"
                      required
                      disabled={isSubmitting}
                      className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 disabled:opacity-50"
                      placeholder="Last name"
                    />
                  </label>
                </div>

                <div className="rounded-md border border-border bg-secondary/20 p-3">
                  <div className="grid grid-cols-1 gap-3">
                    <div>
                      <span className="mb-2 block text-sm font-medium text-foreground/80">
                        Check-in / Check-out
                      </span>
                      <input type="hidden" name="check-in" value={range?.from ? formatDateForInput(range.from) : ""} />
                      <input type="hidden" name="check-out" value={range?.to ? formatDateForInput(range.to) : ""} />
                      <BookingCalendar
                        selected={range}
                        onSelect={setRange}
                        blockedRanges={blockedRanges}
                        status={availabilityStatus}
                        onRetry={reloadAvailability}
                        numberOfMonths={1}
                        compact
                        minNights={minNights}
                      />
                      <p className="mt-2 text-sm font-medium text-foreground/80">
                        {range?.from && range?.to
                          ? `${range.from.toLocaleDateString("en-GB", { day: "numeric", month: "short" })} → ${range.to.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}`
                          : "Select your check-in and check-out dates"}
                      </p>
                      {seasonPricing && <StayTotal range={range} pricing={seasonPricing} />}
                      {propertyName && range?.from && range?.to && selectedNights < minNights && (
                        <p className="mt-2 text-sm font-medium text-secondary">
                          Minimum stay: {minNights} night{minNights !== 1 ? "s" : ""}. Please select at least {minNights - selectedNights} more night{minNights - selectedNights !== 1 ? "s" : ""}.
                        </p>
                      )}
                    </div>

                    <label className="block text-sm text-foreground/80">
                      <span className="mb-2 block font-medium">Guests</span>
                      {propertyName === "The Rest" ? (
                        <select
                          name="party-size"
                          disabled={isSubmitting}
                          className="w-full rounded-md border border-border bg-secondary/40 px-2 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 disabled:opacity-50"
                        >
                          <option>1 guest</option>
                          <option>2 guests</option>
                        </select>
                      ) : (
                        <select
                          name="party-size"
                          disabled={isSubmitting}
                          className="w-full rounded-md border border-border bg-secondary/40 px-2 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 disabled:opacity-50"
                        >
                          <option>1 guest</option>
                          <option>2 guests</option>
                          <option>3 guests</option>
                          <option>4 guests</option>
                          <option>5 guests</option>
                          <option>6 guests</option>
                        </select>
                      )}
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-foreground/80">
                    <span className="mb-2 block font-medium">Email</span>
                    <input
                      type="email"
                      name="email"
                      required
                      disabled={isSubmitting}
                      className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 disabled:opacity-50"
                      placeholder="Email"
                    />
                  </label>

                  <label className="block text-sm text-foreground/80">
                    <span className="mb-2 block font-medium">Phone number</span>
                    <input
                      type="tel"
                      name="phone-number"
                      disabled={isSubmitting}
                      className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 disabled:opacity-50"
                      placeholder="UK"
                    />
                  </label>
                </div>

                <label className="block text-sm text-foreground/80">
                  <span className="mb-2 block font-medium">Message</span>
                  <textarea
                    name="message"
                    rows={4}
                    required
                    disabled={isSubmitting}
                    className="w-full rounded-md border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-foreground/30 disabled:opacity-50"
                    placeholder="Message"
                  />
                </label>

                {submitMessage && (
                  <p className="text-sm text-foreground/80">{submitMessage}</p>
                )}

                <PrivacyNote />

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isSubmitting || !minNightsMet}
                    className="w-full rounded-sm bg-primary px-5 py-3 text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110 disabled:opacity-50"
                  >
                    {isSubmitting ? "Sending..." : "Send"}
                  </button>
                </div>
              </form>
            </div>

            <div className="w-full max-w-sm lg:max-w-md rounded-sm mx-auto lg:mx-0 lg:border border-white/20 lg:bg-surface/95 p-5 lg:shadow-[0_30px_80px_rgba(15,23,42,0.25)] lg:backdrop-blur-sm lg:p-6 lg:hidden">
              <div className="mb-4 hidden lg:block ">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-foreground/60">
                  {propertyName || "Property"}
                </p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                  Book your stay
                </h3>
              </div>

              {bookingEnabled ? (
                <div className="flex justify-center ">
                  <Link
                    href={propertySlug ? `/${propertySlug}/book` : "/book"}
                    aria-label="Book Now"
                    className="block w-full max-w-sm rounded-sm bg-primary px-5 py-3 text-center text-sm font-semibold uppercase tracking-wide text-foreground"
                  >
                    Book now
                  </Link>
                </div>
              ) : (
                <div className="flex justify-center">
                  <ContactButton
                    aria-label="Send enquiry"
                    className="w-full max-w-sm rounded-sm bg-primary px-8 text-center py-4 text-md font-semibold shadow-sm uppercase tracking-wide text-foreground"
                    contactPhone={contactPhone ?? undefined}
                    propertyName={propertyName}
                    propertySlug={propertySlug}
                    minNights={minNights}
                    seasonPricing={seasonPricing}
                  >
                    Send enquiry
                  </ContactButton>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
