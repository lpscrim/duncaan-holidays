import { prisma } from "@/lib/prisma";
import Stripe from "stripe";
import { bookingEnabled } from "@/lib/features";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

function getStripeClient() {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }

  return new Stripe(secretKey);
}

export async function POST(req: NextRequest) {
  // Online booking is switched off (see lib/features.ts).
  if (!bookingEnabled) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig || !process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing signature or secret" }, { status: 400 });
  }

  let stripe: Stripe;
  try {
    stripe = getStripeClient();
  } catch {
    return NextResponse.json({ error: "Stripe is not configured" }, { status: 500 });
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
  }

  if (event.type === "payment_intent.payment_failed") {
    await prisma.booking.updateMany({
      where: { stripePaymentIntentId: pi.id },
      data: { status: "failed" },
    });
  }

  return NextResponse.json({ received: true });
}
