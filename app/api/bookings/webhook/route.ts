import { prisma } from "@/lib/prisma";
import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Stripe requires the raw body for webhook signature verification
export const config = { api: { bodyParser: false } };

async function pushBookingToBeds24(bookingId: string) {
  const apiKey = process.env.BEDS24_API_KEY;
  const roomId = process.env.BEDS24_ROOM_ID;
  if (!apiKey || !roomId) return;

  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return;

  // Get auth token
  const tokenRes = await fetch("https://api.beds24.com/v2/authentication/token", {
    method: "GET",
    headers: { refreshToken: apiKey },
  });
  if (!tokenRes.ok) return;
  const { token } = await tokenRes.json() as { token: string };

  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  const [firstName, ...rest] = booking.guestName.trim().split(" ");
  const lastName = rest.join(" ") || "-";

  await fetch("https://api.beds24.com/v2/bookings", {
    method: "POST",
    headers: { token, "Content-Type": "application/json" },
    body: JSON.stringify([
      {
        roomId: Number(roomId),
        // channelId 70 = direct/homepage booking in Beds24
        channelId: 70,
        checkIn: fmt(booking.checkIn),
        checkOut: fmt(booking.checkOut),
        numAdult: booking.guests,
        price: booking.totalAmount / 100,
        guestFirstName: firstName,
        guestName: lastName,
        guestEmail: booking.guestEmail,
        guestPhone: booking.guestPhone,
        status: "confirmed",
        notifyGuest: 0,
        notes: booking.notes || `Booked via website. Stripe PI: ${booking.stripePaymentIntentId}`,
      },
    ]),
  });
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const pi = event.data.object as Stripe.PaymentIntent;

  if (event.type === "payment_intent.succeeded") {
    await prisma.booking.updateMany({
      where: { stripePaymentIntentId: pi.id },
      data: { status: "confirmed" },
    });

    // Push the confirmed booking to Beds24 (blocks Airbnb + Booking.com)
    const booking = await prisma.booking.findFirst({
      where: { stripePaymentIntentId: pi.id },
      select: { id: true },
    });
    if (booking) {
      await pushBookingToBeds24(booking.id);
    }
  }

  if (event.type === "payment_intent.payment_failed") {
    await prisma.booking.updateMany({
      where: { stripePaymentIntentId: pi.id },
      data: { status: "failed" },
    });
  }

  return NextResponse.json({ received: true });
}
