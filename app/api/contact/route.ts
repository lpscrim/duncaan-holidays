import { after, NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getContactEmail } from "@/lib/contact";
import { getSiteConfig } from "@/lib/data";
import { escapeHtml } from "@/lib/escapeHtml";
import { buildGuestConfirmation } from "@/lib/guestConfirmation";
import { getBlockedRanges } from "@/lib/availability";
import { isAvailable, parseDateInput } from "@/lib/ical";
import { prisma } from "@/lib/prisma";
import { isRateLimited, rateLimitResponse } from "@/lib/rateLimit";
import {
  formatPence,
  getSeasonPricing,
  quoteStay,
  type SeasonPricing,
  type StayQuote,
} from "@/lib/seasonPricing";

const MAX_LENGTHS: Record<string, number> = {
  "first-name": 100,
  "last-name": 100,
  email: 254,
  message: 5000,
  "form-type": 50,
  "phone-number": 50,
  country: 60,
  property: 150,
  "property-slug": 100,
  "check-in": 30,
  "check-out": 30,
  "party-size": 10,
};

const HOUR_MS = 60 * 60 * 1000;

/** Work the price out here rather than trusting a figure sent by the browser. */
function describeTotal(quote: StayQuote, pricing: SeasonPricing) {
  const parts = [
    ...(quote.lowNights ? [`${quote.lowNights} low season × ${formatPence(pricing.low)}`] : []),
    ...(quote.highNights ? [`${quote.highNights} high season × ${formatPence(pricing.high)}`] : []),
    ...(quote.unpricedNights ? [`${quote.unpricedNights} with no set rate`] : []),
  ].join(", ");
  return quote.unpricedNights
    ? `To be confirmed (nights: ${parts})`
    : `${formatPence(quote.total)} (nights: ${parts})`;
}

/**
 * Look up the stay being asked about and check it against a fresh copy of the
 * calendar feeds. Null when the enquiry isn't for particular dates.
 */
async function getStay(propertySlug: string, checkInValue: string, checkOutValue: string) {
  const checkIn = parseDateInput(checkInValue);
  const checkOut = parseDateInput(checkOutValue);
  const nights = Math.round((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
  if (!propertySlug || !(nights > 0 && nights < 400)) return null;

  try {
    const property = await prisma.property.findUnique({ where: { slug: propertySlug } });
    if (!property) return null;

    let availability: "available" | "unavailable" | "unknown";
    try {
      const blocked = await getBlockedRanges(property, { fresh: true });
      availability = isAvailable(checkIn, checkOut, blocked) ? "available" : "unavailable";
    } catch (error) {
      console.error(`Could not check availability for ${propertySlug}`, error);
      availability = "unknown";
    }
    return { propertyName: property.name, checkIn, checkOut, nights, availability };
  } catch (error) {
    console.error(`Could not look up ${propertySlug}`, error);
    return null;
  }
}

export async function POST(request: NextRequest) {
  const limited = rateLimitResponse(request, "contact", 5, 10 * 60 * 1000);
  if (limited) return limited;

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error("Not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot field — bots tend to fill every input, humans never see it.
  if (typeof body["bot-field"] === "string" && body["bot-field"].trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  for (const [field, max] of Object.entries(MAX_LENGTHS)) {
    if (String(body[field] ?? "").trim().length > max) {
      return NextResponse.json({ error: "One of the fields is too long." }, { status: 400 });
    }
  }

  const firstName = String(body["first-name"] ?? "").trim();
  const lastName = String(body["last-name"] ?? "").trim();
  const email = String(body["email"] ?? "").trim();
  const message = String(body["message"] ?? "").trim();

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!firstName || !lastName || !email || !message || !emailPattern.test(email)) {
    return NextResponse.json({ error: "Missing or invalid required fields." }, { status: 400 });
  }

  const toEmail = process.env.CONTACT_TO_EMAIL;
  if (!process.env.RESEND_API_KEY || !toEmail) {
    console.error("Contact form: RESEND_API_KEY or CONTACT_TO_EMAIL is not configured.");
    return NextResponse.json({ error: "Email is not configured." }, { status: 500 });
  }

  // Supports multiple recipients via a comma-separated CONTACT_TO_EMAIL value.
  const toEmails = toEmail.split(",").map((address) => address.trim()).filter(Boolean);

  const formType = String(body["form-type"] ?? "Contact");
  const phone = String(body["phone-number"] ?? "").trim();
  const country = String(body["country"] ?? "").trim();
  const property = String(body["property"] ?? "").trim();
  const checkIn = String(body["check-in"] ?? "").trim();
  const checkOut = String(body["check-out"] ?? "").trim();
  const partySize = String(body["party-size"] ?? "").trim();
  const propertySlug = String(body["property-slug"] ?? "").trim();
  const [stay, config] = await Promise.all([
    getStay(propertySlug, checkIn, checkOut),
    getSiteConfig(),
  ]);
  if (stay?.availability === "unavailable") {
    return NextResponse.json({ error: "Those dates are no longer available." }, { status: 409 });
  }
  const pricing = getSeasonPricing(config, propertySlug);
  const quote = stay && pricing ? quoteStay(stay.checkIn, stay.checkOut, pricing) : undefined;
  const total = quote && pricing ? describeTotal(quote, pricing) : "";

  const detailRows: [string, string][] = [
    ["Name", `${firstName} ${lastName}`],
    ["Email", email],
    ...(phone ? [["Phone", `${country ? country + " " : ""}${phone}`] as [string, string]] : []),
    ...(property ? [["Property", property] as [string, string]] : []),
    ...(checkIn ? [["Check-in", checkIn] as [string, string]] : []),
    ...(checkOut ? [["Check-out", checkOut] as [string, string]] : []),
    ...(partySize ? [["Guests", partySize] as [string, string]] : []),
    ...(total ? [["Total shown to guest", total] as [string, string]] : []),
    ...(stay?.availability === "unknown"
      ? [["Availability", "Could not be checked. Please check these dates before replying."] as [string, string]]
      : []),
  ];

  const html = `
    <h2>${escapeHtml(formType)}</h2>
    <table cellpadding="4">
      ${detailRows
        .map(([label, value]) => `<tr><td><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(value)}</td></tr>`)
        .join("")}
    </table>
    <p><strong>Message</strong></p>
    <p>${escapeHtml(message).replace(/\n/g, "<br>")}</p>
  `;

  const resend = new Resend(process.env.RESEND_API_KEY);

  try {
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL ?? "Website <onboarding@resend.dev>",
      to: toEmails,
      replyTo: email,
      subject: `${formType} from ${firstName} ${lastName}`,
      html,
    });

    if (error) {
      console.error("Resend rejected the email", error);
      return NextResponse.json({ error: "Failed to send message." }, { status: 502 });
    }

    // Guests can only be emailed from our own verified address.
    const fromAddress = process.env.CONTACT_FROM_EMAIL?.match(/[^\s<>]+@[^\s<>]+/)?.[0];
    // Anyone can type someone else's address, so cap how many each address can be sent.
    if (stay && fromAddress && !isRateLimited(`confirmation:${email.toLowerCase()}`, 3, 24 * HOUR_MS)) {
      const siteName = config.site_name || "Dun Caan Holidays";
      const contactEmail = getContactEmail(config);
      const confirmation = buildGuestConfirmation({
        ...stay,
        siteName,
        contactEmail,
        firstName,
        guests: partySize,
        quote,
      });
      // The enquiry has already arrived, so a failure here must not affect the guest.
      after(async () => {
        try {
          const { error: confirmationError } = await resend.emails.send({
            from: `${siteName} <${fromAddress}>`,
            to: email,
            replyTo: contactEmail,
            ...confirmation,
          });
          if (confirmationError) console.error("Guest confirmation was rejected", confirmationError);
        } catch (err) {
          console.error("Failed to send guest confirmation", err);
        }
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to send contact email", error);
    return NextResponse.json({ error: "Failed to send message." }, { status: 502 });
  }
}
