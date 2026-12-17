import { prisma } from "@/lib/prisma";
import { bookingEnabled } from "@/lib/features";
import { NextRequest, NextResponse } from "next/server";

/**
 * Beds24 webhook receiver.
 *
 * Beds24 sends a POST to this URL when a booking is created, updated or
 * cancelled on any connected channel (Airbnb, Booking.com, etc.).
 *
 * Set up in Beds24: Settings → Apps & Integrations → Webhooks
 * URL: https://yourdomain.com/api/beds24/webhook
 *
 * We use a shared secret in the Authorization header to verify requests.
 * All requests are rejected until it is set.
 * Set BEDS24_WEBHOOK_SECRET in your environment and configure the same value
 * in the Beds24 webhook header settings.
 */

type Beds24WebhookPayload = {
  event?: string;        // "newBooking" | "modifiedBooking" | "cancelledBooking"
  bookingId?: number;    // Beds24 booking ID
  roomId?: number;
  checkIn?: string;      // "YYYY-MM-DD"
  checkOut?: string;     // "YYYY-MM-DD"
  numAdult?: number;
  guestFirstName?: string;
  guestName?: string;    // last name in Beds24
  guestEmail?: string;
  guestPhone?: string;
  price?: number;        // total in account currency
  commission?: number;   // channel commission in account currency (if provided by Beds24)
  status?: string;
};

export async function POST(req: NextRequest) {
  // Online booking is switched off (see lib/features.ts).
  if (!bookingEnabled) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Verify the shared secret
  const secret = process.env.BEDS24_WEBHOOK_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: Beds24WebhookPayload;
  try {
    payload = await req.json() as Beds24WebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  try {

  const { event, bookingId, checkIn, checkOut, guestFirstName, guestName, guestEmail, guestPhone, numAdult, price, commission } = payload;

  // We need a Beds24 booking ID to correlate records
  if (!bookingId) {
    return NextResponse.json({ received: true });
  }

  const externalId = `beds24_${bookingId}`;

  if (event === "cancelledBooking") {
    await prisma.booking.updateMany({
      where: { stripePaymentIntentId: externalId },
      data: { status: "cancelled" },
    });
    return NextResponse.json({ received: true });
  }

  if (event === "newBooking" || event === "modifiedBooking") {
    if (!checkIn || !checkOut) {
      return NextResponse.json({ received: true });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.round(
      (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const fullName = [guestFirstName, guestName].filter(Boolean).join(" ") || "Guest";
    const totalPence = Math.round((price ?? 0) * 100);
    const channelFeePence = Math.round((commission ?? 0) * 100);

    await prisma.booking.upsert({
      where: { stripePaymentIntentId: externalId },
      create: {
        checkIn: checkInDate,
        checkOut: checkOutDate,
        nights,
        guestName: fullName,
        guestEmail: guestEmail ?? "",
        guestPhone: guestPhone ?? "",
        guests: numAdult ?? 1,
        totalAmount: totalPence,
        applicationFee: 0,
        stripeFee: 0,
        channelFee: channelFeePence,
        status: "confirmed",
        // Re-use stripePaymentIntentId field as a stable external-booking ID
        stripePaymentIntentId: externalId,
        notes: `Channel booking via Beds24 (ID: ${bookingId})`,
      },
      update: {
        checkIn: checkInDate,
        checkOut: checkOutDate,
        nights,
        guestName: fullName,
        guestEmail: guestEmail ?? "",
        guestPhone: guestPhone ?? "",
        guests: numAdult ?? 1,
        totalAmount: totalPence,
        channelFee: channelFeePence,
        status: "confirmed",
      },
    });
  }

  return NextResponse.json({ received: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[beds24/webhook]", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
