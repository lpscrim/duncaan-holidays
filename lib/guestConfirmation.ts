import { escapeHtml } from "@/lib/escapeHtml";
import { formatPence, type StayQuote } from "@/lib/seasonPricing";

interface GuestConfirmation {
  siteName: string;
  contactEmail: string;
  firstName: string;
  propertyName: string;
  checkIn: Date;
  checkOut: Date;
  nights: number;
  guests: string;
  /** Undefined when the property has no rates yet. */
  quote?: StayQuote;
}

const formatDate = (date: Date) =>
  date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

/**
 * The "we've received your enquiry" email for guests.
 *
 * Anyone can type someone else's address into the form, so this never repeats
 * the message or other free text that could be used to send spam.
 */
export function buildGuestConfirmation(details: GuestConfirmation) {
  const { siteName, contactEmail, propertyName, checkIn, checkOut, nights, quote } = details;
  const firstName = /^\p{L}[\p{L}' -]{0,39}$/u.test(details.firstName) ? details.firstName : "there";
  const guests = parseInt(details.guests, 10);

  const rows: [string, string][] = [
    ["Property", propertyName],
    ["Check-in", formatDate(checkIn)],
    ["Check-out", formatDate(checkOut)],
    ["Nights", String(nights)],
    ...(guests >= 1 && guests <= 20 ? [["Guests", String(guests)] as [string, string]] : []),
    ["Total", quote && quote.unpricedNights === 0 ? formatPence(quote.total) : "We'll confirm the price when we reply"],
  ];

  const intro = `Thank you for your enquiry about ${propertyName}. We've received it and will reply as soon as we can.`;
  const notBooked = "Your stay isn't booked yet. We'll be in touch to confirm the dates and what happens next.";
  const questions = `If you have any questions or need to change something, just reply to this email or write to ${contactEmail}.`;
  const notYou = "If you didn't make this enquiry, you can ignore this email.";

  const text = [
    `Hi ${firstName},`,
    intro,
    rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
    notBooked,
    questions,
    siteName,
    notYou,
  ].join("\n\n");

  const html = `
    <div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#080a08;max-width:560px">
      <p>Hi ${escapeHtml(firstName)},</p>
      <p>${escapeHtml(intro)}</p>
      <table cellpadding="6" style="border-collapse:collapse;margin:16px 0">
        ${rows
          .map(
            ([label, value]) =>
              `<tr><td style="padding-right:24px"><strong>${escapeHtml(label)}</strong></td><td>${escapeHtml(value)}</td></tr>`
          )
          .join("")}
      </table>
      <p><strong>${escapeHtml(notBooked)}</strong></p>
      <p>${escapeHtml(questions)}</p>
      <p>${escapeHtml(siteName)}</p>
      <p style="font-size:13px;color:#666">${escapeHtml(notYou)}</p>
    </div>
  `;

  return { subject: `We've received your enquiry: ${propertyName}`, text, html };
}
