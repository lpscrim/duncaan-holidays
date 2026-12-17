import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { getSiteConfig } from "@/lib/data";
import { getBlockedRanges } from "@/lib/availability";
import { isAvailable, parseDateInput } from "@/lib/ical";
import { prisma } from "@/lib/prisma";
import { formatPence, getSeasonPricing, quoteStay } from "@/lib/seasonPricing";

/** Work the total out here rather than trusting a figure sent by the browser. */
async function describeTotal(propertySlug: string, checkIn: string, checkOut: string) {
  if (!propertySlug || !checkIn || !checkOut) return "";
  const from = parseDateInput(checkIn);
  const to = parseDateInput(checkOut);
  const days = (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
  if (!(days > 0 && days < 400)) return "";

  const pricing = getSeasonPricing(await getSiteConfig(), propertySlug);
  if (!pricing) return "";

  const quote = quoteStay(from, to, pricing);
  const parts = [
    ...(quote.lowNights ? [`${quote.lowNights} low season × ${formatPence(pricing.low)}`] : []),
    ...(quote.highNights ? [`${quote.highNights} high season × ${formatPence(pricing.high)}`] : []),
    ...(quote.unpricedNights ? [`${quote.unpricedNights} with no set rate`] : []),
  ].join(", ");
  return quote.unpricedNights
    ? `To be confirmed (nights: ${parts})`
    : `${formatPence(quote.total)} (nights: ${parts})`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Check the dates against a fresh copy of the calendar feeds. */
async function checkAvailability(propertySlug: string, checkIn: string, checkOut: string) {
  const from = parseDateInput(checkIn);
  const to = parseDateInput(checkOut);
  if (!propertySlug || !(from < to)) return "not-applicable";
  try {
    const property = await prisma.property.findUnique({ where: { slug: propertySlug } });
    if (!property) return "not-applicable";
    const blocked = await getBlockedRanges(property, { fresh: true });
    return isAvailable(from, to, blocked) ? "available" : "unavailable";
  } catch (error) {
    console.error(`Could not check availability for ${propertySlug}`, error);
    return "unknown";
  }
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot field — bots tend to fill every input, humans never see it.
  if (typeof body["bot-field"] === "string" && body["bot-field"].trim() !== "") {
    return NextResponse.json({ ok: true });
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
  const availability = await checkAvailability(propertySlug, checkIn, checkOut);
  if (availability === "unavailable") {
    return NextResponse.json({ error: "Those dates are no longer available." }, { status: 409 });
  }
  const total = await describeTotal(propertySlug, checkIn, checkOut);

  const detailRows: [string, string][] = [
    ["Name", `${firstName} ${lastName}`],
    ["Email", email],
    ...(phone ? [["Phone", `${country ? country + " " : ""}${phone}`] as [string, string]] : []),
    ...(property ? [["Property", property] as [string, string]] : []),
    ...(checkIn ? [["Check-in", checkIn] as [string, string]] : []),
    ...(checkOut ? [["Check-out", checkOut] as [string, string]] : []),
    ...(partySize ? [["Guests", partySize] as [string, string]] : []),
    ...(total ? [["Total shown to guest", total] as [string, string]] : []),
    ...(availability === "unknown"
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

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to send contact email", error);
    return NextResponse.json({ error: "Failed to send message." }, { status: 502 });
  }
}
