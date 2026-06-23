import { prisma } from "@/lib/prisma";
import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

// Stripe requires the raw body for webhook signature verification
export const config = { api: { bodyParser: false } };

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
  }

  if (event.type === "payment_intent.payment_failed") {
    await prisma.booking.updateMany({
      where: { stripePaymentIntentId: pi.id },
      data: { status: "failed" },
    });
  }

  return NextResponse.json({ received: true });
}
