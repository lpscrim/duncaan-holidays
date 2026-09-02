import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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

  const detailRows: [string, string][] = [
    ["Name", `${firstName} ${lastName}`],
    ["Email", email],
    ...(phone ? [["Phone", `${country ? country + " " : ""}${phone}`] as [string, string]] : []),
    ...(property ? [["Property", property] as [string, string]] : []),
    ...(checkIn ? [["Check-in", checkIn] as [string, string]] : []),
    ...(checkOut ? [["Check-out", checkOut] as [string, string]] : []),
    ...(partySize ? [["Guests", partySize] as [string, string]] : []),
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
