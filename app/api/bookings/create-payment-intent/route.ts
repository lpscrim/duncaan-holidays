import { prisma } from "@/lib/prisma";
import { getBlockedRangesFromICal, isAvailable, parseDateInput } from "@/lib/ical";
import { getSeasonPricing, quoteStay, seasonPricingKey } from "@/lib/seasonPricing";
import Stripe from "stripe";
import { bookingEnabled } from "@/lib/features";
import { NextRequest, NextResponse } from "next/server";

const PLATFORM_FEE_PCT = 0.015; // 1.5% platform cut

export async function POST(req: NextRequest) {
  // Online booking is switched off (see lib/features.ts).
  if (!bookingEnabled) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = (await req.json()) as {
    propertySlug: string;
    checkIn: string;
    checkOut: string;
    guestName: string;
    guestEmail: string;
    guestPhone?: string;
    guests?: string;
  };

  const { propertySlug, checkIn, checkOut, guestName, guestEmail, guestPhone, guests } = body;

  if (!propertySlug || !guestName || !guestEmail || !checkIn || !checkOut) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const checkInDate = parseDateInput(checkIn);
  const checkOutDate = parseDateInput(checkOut);

  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
    return NextResponse.json({ error: "Invalid dates" }, { status: 400 });
  }

  const nights = Math.round(
    (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (nights < 1) {
    return NextResponse.json({ error: "Minimum stay is 1 night" }, { status: 400 });
  }

  // ── Load property ────────────────────────────────────────────────────────────
  const property = await prisma.property.findUnique({ where: { slug: propertySlug } });
  if (!property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  if (!property.isActive) {
    return NextResponse.json({ error: "This property is not currently available" }, { status: 409 });
  }
  if (property.parentId) {
    const parent = await prisma.property.findUnique({ where: { id: property.parentId } });
    if (parent && !parent.isActive) {
      return NextResponse.json({ error: "This property is not currently available" }, { status: 409 });
    }
  }

  // ── Minimum nights ───────────────────────────────────────────────────────────
  const minNights = property.minNights ?? 1;
  if (nights < minNights) {
    return NextResponse.json(
      { error: `Minimum stay is ${minNights} night${minNights !== 1 ? "s" : ""}` },
      { status: 400 }
    );
  }

  // ── Availability: iCal feeds ─────────────────────────────────────────────────
  let blockedFromICal;
  try {
    blockedFromICal = await getBlockedRangesFromICal(property.icalUrls, { fresh: true });
  } catch {
    return NextResponse.json(
      { error: "We couldn't check availability just now. Please try again." },
      { status: 503 }
    );
  }
  if (!isAvailable(checkInDate, checkOutDate, blockedFromICal)) {
    return NextResponse.json(
      { error: "Those dates are no longer available" },
      { status: 409 }
    );
  }

  // ── Availability: local pending/confirmed bookings ───────────────────────────
  const pendingCutoff = new Date(Date.now() - 30 * 60 * 1000);
  const overlap = await prisma.booking.findFirst({
    where: {
      propertyId: property.id,
      OR: [
        { status: "confirmed" },
        { status: "pending", createdAt: { gte: pendingCutoff } },
      ],
      AND: [
        {
          OR: [
            { checkIn: { gte: checkInDate, lt: checkOutDate } },
            { checkOut: { gt: checkInDate, lte: checkOutDate } },
            { checkIn: { lte: checkInDate }, checkOut: { gte: checkOutDate } },
          ],
        },
      ],
    },
  });
  if (overlap) {
    return NextResponse.json(
      { error: "Those dates are no longer available" },
      { status: 409 }
    );
  }

  // ── Pricing ──────────────────────────────────────────────────────────────────
  const seasonKey = seasonPricingKey(propertySlug);
  const seasonConfig = await prisma.siteConfig.findUnique({ where: { key: seasonKey } });
  const seasonPricing = getSeasonPricing({ [seasonKey]: seasonConfig?.value ?? "" }, propertySlug);

  let totalAmount: number;
  if (seasonPricing) {
    const quote = quoteStay(checkInDate, checkOutDate, seasonPricing);
    if (quote.unpricedNights > 0) {
      return NextResponse.json(
        { error: "Those dates are priced on request. Please contact us to book." },
        { status: 400 }
      );
    }
    totalAmount = quote.total;
  } else {
    let nightlyRatePence: number;
    if (property.nightlyRate > 0) {
      nightlyRatePence = property.nightlyRate;
    } else {
      const cfg = await prisma.siteConfig.findUnique({ where: { key: "nightly_rate" } });
      nightlyRatePence = Math.round(parseFloat(cfg?.value ?? "100") * 100);
    }

    const roundToNearest10 = (p: number) => Math.round(p / 1000) * 1000;
    totalAmount = nights * roundToNearest10(nightlyRatePence);
  }

  const platformFee = Math.round(totalAmount * PLATFORM_FEE_PCT);
  // Stripe UK domestic card processing estimate (1.5% + 20p)
  const stripeFeeEstimate = Math.round(totalAmount * 0.015) + 20;
  const applicationFee = platformFee + stripeFeeEstimate;

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Payment is not configured yet" }, { status: 503 });
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  const piOptions: Stripe.PaymentIntentCreateParams = {
    amount: totalAmount,
    currency: "gbp",
    metadata: {
      propertySlug,
      propertyId: property.id,
      checkIn: checkInDate.toISOString(),
      checkOut: checkOutDate.toISOString(),
      guestEmail,
      nights: String(nights),
    },
  };

  if (process.env.STRIPE_CONNECTED_ACCOUNT_ID) {
    piOptions.application_fee_amount = applicationFee;
    piOptions.transfer_data = {
      destination: process.env.STRIPE_CONNECTED_ACCOUNT_ID,
    };
  }

  let paymentIntent: Stripe.PaymentIntent;
  try {
    paymentIntent = await stripe.paymentIntents.create(piOptions);
  } catch (err) {
    const stripeMessage = err instanceof Stripe.errors.StripeError ? err.message : null;
    console.error("[create-payment-intent] Stripe error:", stripeMessage ?? err);
    return NextResponse.json(
      { error: "Payment could not be initialised. Please try again or contact us." },
      { status: 502 }
    );
  }

  const booking = await prisma.booking.create({
    data: {
      propertyId: property.id,
      checkIn: checkInDate,
      checkOut: checkOutDate,
      nights,
      guestName,
      guestEmail,
      guestPhone: guestPhone ?? "",
      guests: parseInt(guests ?? "1") || 1,
      totalAmount,
      applicationFee: process.env.STRIPE_CONNECTED_ACCOUNT_ID ? applicationFee : 0,
      stripeFee: process.env.STRIPE_CONNECTED_ACCOUNT_ID ? stripeFeeEstimate : 0,
      channelFee: 0,
      stripePaymentIntentId: paymentIntent.id,
      status: "pending",
    },
  });

  return NextResponse.json({
    clientSecret: paymentIntent.client_secret,
    bookingId: booking.id,
    totalAmount,
    nights,
  });
}
