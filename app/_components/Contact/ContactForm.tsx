  "use client";
import { useState, useEffect, useRef } from "react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import type { DateRange } from "react-day-picker";
import Button from "../UI/Button";
import PrivacyNote from "./PrivacyNote";
import BookingCalendar from "@/_components/Book/BookingCalendar";
import SeasonRates from "@/_components/Book/SeasonRates";
import StayTotal from "@/_components/Book/StayTotal";
import type { SeasonPricing } from "@/lib/seasonPricing";
import { formatDateForInput } from "@/lib/ical";
import { useBlockedDates } from "@/lib/useBlockedDates";
import {
  Dialog,
  DialogBackdrop,
  DialogPanel,
  DialogTitle,
} from "@headlessui/react";

const countryOptions = [
  "UK",
  "AF",
  "AL",
  "DZ",
  "AS",
  "AD",
  "AO",
  "AI",
  "AQ",
  "AG",
  "AR",
  "AM",
  "AW",
  "AU",
  "AT",
  "AZ",
  "BS",
  "BH",
  "BD",
  "BB",
  "BY",
  "BE",
  "BZ",
  "BJ",
  "BM",
  "BT",
  "BO",
  "BA",
  "BW",
  "BV",
  "BR",
  "BN",
  "BG",
  "BF",
  "BI",
  "KH",
  "CM",
  "CA",
  "CV",
  "KY",
  "CF",
  "TD",
  "CL",
  "CN",
  "CX",
  "CC",
  "CO",
  "KM",
  "CG",
  "CK",
  "CR",
  "CI",
  "HR",
  "CU",
  "CY",
  "CZ",
  "DK",
  "DJ",
  "DM",
  "DO",
  "TL",
  "EC",
  "EG",
  "SV",
  "GQ",
  "ER",
  "EE",
  "ET",
  "FK",
  "FJ",
  "FI",
  "FR",
  "GF",
  "PF",
  "GA",
  "GM",
  "GE",
  "DE",
  "GH",
  "GI",
  "GR",
  "GL",
  "GD",
  "GP",
  "GU",
  "GT",
  "GN",
  "GW",
  "GY",
  "HT",
  "HN",
  "HK",
  "HU",
  "IS",
  "IN",
  "ID",
  "IR",
  "IQ",
  "IE",
  "IL",
  "IT",
  "JM",
  "JP",
  "JO",
  "KZ",
  "KE",
  "KI",
  "KP",
  "KR",
  "KW",
  "KG",
  "LA",
  "LV",
  "LB",
  "LS",
  "LR",
  "LY",
  "LI",
  "LT",
  "LU",
  "MO",
  "MK",
  "MG",
  "MW",
  "MY",
  "MV",
  "ML",
  "MT",
  "MH",
  "MQ",
  "MR",
  "MU",
  "YT",
  "MX",
  "FM",
  "MD",
  "MC",
  "MN",
  "MS",
  "MA",
  "MZ",
  "MM",
  "NA",
  "NR",
  "NP",
  "NL",
  "NZ",
  "NI",
  "NE",
  "NG",
  "NU",
  "NF",
  "NO",
  "OM",
  "PK",
  "PW",
  "PA",
  "PG",
  "PY",
  "PE",
  "PH",
  "PN",
  "PL",
  "PT",
  "PR",
  "QA",
  "RE",
  "RO",
  "RU",
  "RW",
  "KN",
  "LC",
  "VC",
  "WS",
  "SM",
  "SA",
  "RS",
  "SN",
  "SC",
  "SL",
  "SG",
  "SK",
  "SI",
  "SB",
  "SO",
  "ZA",
  "ES",
  "LK",
  "SH",
  "SD",
  "SR",
  "SZ",
  "SE",
  "CH",
  "SY",
  "TW",
  "TJ",
  "TZ",
  "TH",
  "TG",
  "TK",
  "TO",
  "TT",
  "TN",
  "TR",
  "TM",
  "TV",
  "UG",
  "UA",
  "AE",
  "GB",
  "US",
  "UY",
  "UZ",
  "VU",
  "VA",
  "VE",
  "VN",
  "VG",
  "VI",
  "EH",
  "YE",
  "CD",
  "ZM",
  "ZW",
  "XX",
];

export default function Contact({
  open,
  setOpen,
  contactPhone,
  propertyName,
  propertySlug,
  minNights = 1,
  seasonPricing,
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  contactPhone?: string;
  propertyName?: string;
  propertySlug?: string;
  minNights?: number;
  seasonPricing?: SeasonPricing;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [range, setRange] = useState<DateRange | undefined>();
  const { blockedRanges, status: availabilityStatus, reload: reloadAvailability } = useBlockedDates(propertySlug);

  const selectedNights =
    range?.from && range?.to
      ? Math.round((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24))
      : 0;
  const minNightsMet = !propertyName || !range?.from || !range?.to || selectedNights >= minNights;

  // The message shows at the top of the popup, so bring it into view after sending.
  const messageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (submitMessage) messageRef.current?.scrollIntoView({ block: "center" });
  }, [submitMessage]);

  const handleClose = () => {
    setOpen(false);
    setSubmitMessage("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (propertyName && (!range?.from || !range?.to)) {
      setSubmitMessage(`Please select your preferred dates for ${propertyName}.`);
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
        payload[key] = typeof value === "string" ? value : value.name;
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

      if (response.ok) {
        setSubmitMessage("Thank you! Your message has been sent.");
        form.reset();
        setRange(undefined);
        setTimeout(() => {
          handleClose();
        }, 2000);
      } else {
        throw new Error("Form submission failed");
      }
    } catch (error) {
      console.error(error);
      setSubmitMessage(
        "Sorry, there was an error sending your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={setOpen} className="relative z-9999">
      <DialogBackdrop
        transition
        className="fixed inset-0 bg-foreground/70 backdrop-blur-sm transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
      />

      <div data-lenis-prevent className="fixed inset-0 z-10 w-lvw overflow-y-auto overscroll-contain">
        <div style={{ overflowY: 'auto' }} className="flex mx-2 sm:mx-4 my-6 sm:my-2 min-h-svh items-start justify-center text-center sm:items-center ">
          <DialogPanel
            transition
            className={`isolate relative flex w-full ${propertyName ? "max-w-5xl" : "max-w-xl"} max-h-[98dvh] flex-col overflow-hidden rounded-3xl border border-white/20 bg-[rgba(255,255,255,0.96)] text-left shadow-[0_30px_80px_rgba(15,23,42,0.25)] backdrop-blur-sm transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 data-closed:sm:translate-y-0 data-closed:sm:scale-95`}
          >
            <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 md:p-6">
            <div className="relative mb-4 flex items-center justify-between gap-4 text-center">
              <div className="flex-1">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.30em] text-foreground/60">
                  {propertyName ? "Booking enquiry" : "Contact"}
                </p>
                <DialogTitle className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                  {propertyName ? ` ${propertyName}` : "Message us"}
                </DialogTitle>
              </div>
              <div>
                <Button
                  onClick={handleClose}
                  className="h-9 w-9 rounded-sm border border-border bg-secondary/40 text-md font-medium text-foreground shadow-none transition hover:bg-secondary/70 hover:shadow-none hover:-translate-y-0 active:translate-y-0 active:scale-100"
                  aria-label="Close contact form"
                >
                  ✕
                </Button>
              </div>
            </div>

            {!propertyName && (
              <div className="mx-auto max-w-2xl text-center">
                <p className="hidden sm:block mt-2 text-base leading-relaxed text-foreground/75 sm:text-lg">
                  Please send us an email with any questions you have!
                  {contactPhone && <><br />Or call us on <span className="font-medium underline decoration-foreground/40 underline-offset-4">{contactPhone}</span></>}
                </p>
              </div>
            )}

            {submitMessage && (
              <div
                ref={messageRef}
                role="status"
                className={`mx-auto mt-4 max-w-2xl text-center p-4 rounded-md ${
                  submitMessage.includes("Thank you")
                    ? "bg-surface-soft text-primary"
                    : "bg-surface-soft text-button"
                }`}
              >
                {submitMessage}
              </div>
            )}

            <form
              name="contact-1"
              onSubmit={handleSubmit}
              className="mx-auto mt-4 max-w-6xl sm:mt-6"
            >
              <input type="hidden" name="form-type" value={propertyName ? "Booking enquiry" : "Contact"} />
              <input type="text" name="bot-field" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              <div className={propertyName ? "space-y-4 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8" : undefined}>
                {propertyName && (
                  <div>
                    <p className="text-sm/6 font-semibold text-foreground">
                      Property &amp; dates
                    </p>
                    <div className="mt-2.5 grid grid-cols-1 gap-4">
                      <div className="rounded-md border border-border bg-secondary/20 p-3">
                        <input
                          type="hidden"
                          name="property"
                          value={propertyName}
                        />
                        <input
                          type="hidden"
                          name="check-in"
                          value={range?.from ? formatDateForInput(range.from) : ""}
                        />
                        <input
                          type="hidden"
                          name="check-out"
                          value={range?.to ? formatDateForInput(range.to) : ""}
                        />
                        <input type="hidden" name="property-slug" value={propertySlug ?? ""} />
                        {seasonPricing && (
                          <SeasonRates pricing={seasonPricing} className="mb-3 text-foreground" />
                        )}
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
                          <p className="mt-2 text-sm font-medium text-foreground/80">
                            Minimum stay: {minNights} night{minNights !== 1 ? "s" : ""}. Please select at least {minNights - selectedNights} more night{minNights - selectedNights !== 1 ? "s" : ""}.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:gap-y-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="first-name"
                    className="block text-sm/6 font-semibold text-foreground"
                  >
                    First name
                  </label>
                  <div className="mt-2.5">
                    <input
                      id="first-name"
                      name="first-name"
                      type="text"
                      required
                      autoComplete="given-name"
                      disabled={isSubmitting}
                      className="block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="last-name"
                    className="block text-sm/6 font-semibold text-foreground"
                  >
                    Last name
                  </label>
                  <div className="mt-2.5">
                    <input
                      id="last-name"
                      name="last-name"
                      type="text"
                      required
                      autoComplete="family-name"
                      disabled={isSubmitting}
                      className="block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                    />
                  </div>
                </div>

                {propertyName && (
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="party-size"
                      className="block text-xs font-medium text-foreground/70"
                    >
                      Guests
                    </label>
                    <input
                      id="party-size"
                      name="party-size"
                      type="number"
                      min={1}
                      step={1}
                      inputMode="numeric"
                      disabled={isSubmitting}
                      className="mt-1 block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                    />
                  </div>
                )}


                <div className="sm:col-span-2">
                  <label
                    htmlFor="email"
                    className="block text-sm/6 font-semibold text-foreground"
                  >
                    Email
                  </label>
                  <div className="mt-2.5">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      disabled={isSubmitting}
                      className="block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="phone-number"
                    className="block text-sm/6 font-semibold text-foreground"
                  >
                    Phone number
                  </label>
                  <div className="mt-2.5">
                    <div className="flex rounded-md border border-border bg-secondary/40 outline-none transition focus-within:border-foreground/30">
                      <div className="grid shrink-0 grid-cols-1 focus-within:relative">
                        <select
                          id="country"
                          name="country"
                          autoComplete="country"
                          aria-label="Country"
                          disabled={isSubmitting}
                          className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-transparent py-2 pr-7 pl-3.5 text-base text-muted placeholder:text-foreground/50 focus:outline-none sm:text-sm/6 disabled:opacity-50"
                          defaultValue="UK"
                        >
                          {countryOptions.map((country) => (
                            <option key={country}>{country}</option>
                          ))}
                        </select>
                        <ChevronDownIcon
                          aria-hidden="true"
                          className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-muted sm:size-4"
                        />
                      </div>
                      <input
                        id="phone-number"
                        name="phone-number"
                        type="text"
                        placeholder="07123456789"
                        disabled={isSubmitting}
                        className="block min-w-0 grow border-0 bg-transparent py-2.5 pr-3 pl-2 text-base text-foreground placeholder:text-foreground/50 focus:outline-none sm:text-sm/6 disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="message"
                    className="block text-sm/6 font-semibold text-foreground"
                  >
                    Message
                  </label>
                  <div className="mt-2.5">
                    <textarea
                      id="message"
                      name="message"
                      rows={3}
                      required
                      disabled={isSubmitting}
                      className="block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                    />
                  </div>
                </div>
                </div>
              </div>

              <PrivacyNote className="mt-8 text-center" />

              <div className="mt-6 flex items-center justify-center sm:justify-start w-full">
                <Button
                  type="submit"
                  disabled={isSubmitting || !minNightsMet}
                  className={`mx-auto rounded-sm bg-primary px-12 py-3 text-center text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110 sm:w-auto ${
                    isSubmitting || !minNightsMet
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:brightness-110"
                  }`}
                >
                  {isSubmitting ? "Sending..." : "Send"}
                </Button>
              </div>
            </form>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
