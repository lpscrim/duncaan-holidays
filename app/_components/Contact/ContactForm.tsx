  "use client";
import { useState } from "react";
import { ChevronDownIcon } from "@heroicons/react/20/solid";
import Button from "../UI/Button";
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
}: {
  open: boolean;
  setOpen: (value: boolean) => void;
  contactPhone?: string;
  propertyName?: string;
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");

  const handleClose = () => {
    setOpen(false);
    setSubmitMessage("");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const formParams = new URLSearchParams();
      formData.forEach((value, key) => {
        if (typeof value === "string") {
          formParams.append(key, value);
        } else if (value instanceof File) {
          formParams.append(key, value.name);
        }
      });

      const response = await fetch("/contact.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formParams.toString(),
      });

      if (response.ok) {
        setSubmitMessage("Thank you! Your message has been sent.");
        form.reset();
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

      <div className="fixed inset-0 z-10 w-lvw overflow-y-auto">
        <div style={{ overflowY: 'auto' }} className="flex mx-2 sm:mx-4 my-6 sm:my-2 min-h-svh items-start justify-center text-center sm:items-center ">
          <DialogPanel
            transition
            className="isolate relative w-full max-w-3xl overflow-hidden rounded-[28px] border border-white/20 bg-[rgba(255,255,255,0.96)] p-4 text-left shadow-[0_30px_80px_rgba(15,23,42,0.25)] backdrop-blur-sm transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 sm:p-6 md:p-8 data-closed:sm:translate-y-0 data-closed:sm:scale-95"
          >
            <div className="relative mb-6 flex items-center justify-between gap-4 text-center">
              <div className="flex-1">
                <p className="mb-2 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-foreground/60">
                  {propertyName ? "Booking enquiry" : "Contact"}
                </p>
                <DialogTitle className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {propertyName ? `Book ${propertyName}` : "Message us"}
                </DialogTitle>
              </div>
              <div>
                <Button onClick={handleClose}>
                  <p className="rounded-full border border-border bg-secondary/40 px-2.5 py-1 text-sm font-medium text-foreground transition hover:bg-secondary/70">
                    ✕
                  </p>
                </Button>
              </div>
            </div>

            {!propertyName && (
              <div className="mx-auto max-w-2xl text-center">
                <p className="mt-2 text-base leading-relaxed text-foreground/75 sm:text-lg">
                  Please send us an email with any questions you have!
                  {contactPhone && <><br />Or call us on <span className="font-medium underline decoration-foreground/40 underline-offset-4">{contactPhone}</span></>}
                </p>
              </div>
            )}

            {submitMessage && (
              <div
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
              method="POST"
              data-netlify="true"
              data-netlify-honeypot="bot-field"
              onSubmit={handleSubmit}
              className="mx-auto mt-8 max-w-6xl sm:mt-16"
            >
              <input type="hidden" name="form-name" value="contact-2" />
              <input type="hidden" name="form-type" value={propertyName ? "Booking enquiry" : "Contact"} />
              <input type="hidden" name="bot-field" />

              <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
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
                    <p className="text-sm/6 font-semibold text-foreground">
                      Property &amp; dates
                    </p>
                    <div className="mt-2.5 grid grid-cols-2 gap-4 sm:grid-cols-4">
                      <div className="col-span-2 sm:col-span-1">
                        <label
                          htmlFor="property"
                          className="block text-xs font-medium text-foreground/70"
                        >
                          Property
                        </label>
                        <input
                          id="property"
                          name="property"
                          type="text"
                          defaultValue={propertyName}
                          disabled={isSubmitting}
                          className="mt-1 block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="check-in"
                          className="block text-xs font-medium text-foreground/70"
                        >
                          Check-in
                        </label>
                        <input
                          id="check-in"
                          name="check-in"
                          type="date"
                          disabled={isSubmitting}
                          className="mt-1 block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="check-out"
                          className="block text-xs font-medium text-foreground/70"
                        >
                          Check-out
                        </label>
                        <input
                          id="check-out"
                          name="check-out"
                          type="date"
                          disabled={isSubmitting}
                          className="mt-1 block w-full rounded-md border border-border bg-secondary/40 px-3.5 py-2.5 text-base text-foreground outline-none transition placeholder:text-foreground/50 focus:border-foreground/30 disabled:opacity-50"
                        />
                      </div>
                      <div>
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
                    </div>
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

              <div className="mt-10 flex items-center justify-center sm:justify-start w-full">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={`mx-auto rounded-sm bg-primary px-12 py-3 text-center text-sm font-semibold uppercase tracking-wide text-foreground transition hover:brightness-110 sm:w-auto ${
                    isSubmitting
                      ? "opacity-50 cursor-not-allowed"
                      : "hover:brightness-110"
                  }`}
                >
                  {isSubmitting ? "Sending..." : "Send"}
                </Button>
              </div>
            </form>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}
