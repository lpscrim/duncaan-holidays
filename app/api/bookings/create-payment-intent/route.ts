import { prisma } from "@/lib/prisma";
import { getBlockedRangesFromICal, isAvailable } from "@/lib/ical";
import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";

const PLATFORM_FEE_PCT = 0.015; // 1.5% platform cut

export async function POST(req: NextRequest) {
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

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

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
  const blockedFromICal = await getBlockedRangesFromICal(property.icalUrls);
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
  let nightlyRatePence: number;
  if (property.nightlyRate > 0) {
    nightlyRatePence = property.nightlyRate;
  } else {
    const cfg = await prisma.siteConfig.findUnique({ where: { key: "nightly_rate" } });
    nightlyRatePence = Math.round(parseFloat(cfg?.value ?? "100") * 100);
  }

  const roundToNearest10 = (p: number) => Math.round(p / 1000) * 1000;
  const totalAmount = nights * roundToNearest10(nightlyRatePence);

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


async function checkBeds24Availability(
  checkIn: Date,
  checkOut: Date,
  token: string
): Promise<boolean> {
  const roomId = process.env.BEDS24_ROOM_ID!;
  const res = await fetch(
    `https://api.beds24.com/v2/inventory/rooms/availability?roomId=${roomId}&startDate=${fmt(checkIn)}&endDate=${fmt(checkOut)}`,
    { headers: { token } }
  );
  if (!res.ok) return false;
  const data = await res.json() as { data?: { date: string; available: number }[] };
  // All days in range must be available (available > 0)
  return (data.data ?? []).every((d) => d.available > 0);
}

export async function POST(req: NextRequest) {
  const body = await req.json() as {
    checkIn: string;
    checkOut: string;
    guestName: string;
    guestEmail: string;
    guestPhone?: string;
    guests?: string;
  };

  const { checkIn, checkOut, guestName, guestEmail, guestPhone, guests } = body;

  if (!guestName || !guestEmail || !checkIn || !checkOut) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
    return NextResponse.json({ error: "Invalid dates" }, { status: 400 });
  }

  const nights = Math.round(
    (checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (nights < 1) {
    return NextResponse.json({ error: "Minimum stay is 1 night" }, { status: 400 });
  }

  // Server-side minimum nights enforcement
  const minNightsCfg = await prisma.siteConfig.findUnique({ where: { key: "min_nights" } });
  const serverMinNights = parseInt(minNightsCfg?.value ?? "1") || 1;
  if (nights < serverMinNights) {
    return NextResponse.json(
      { error: `Minimum stay is ${serverMinNights} nights` },
      { status: 400 }
    );
  }

  // ── Availability check ──────────────────────────────────────────────────────
  if (process.env.BEDS24_API_KEY && process.env.BEDS24_ROOM_ID) {
    // Beds24 is the source of truth
    const token = await getBeds24Token();
    if (!token) {
      return NextResponse.json({ error: "Could not verify availability" }, { status: 502 });
    }
    const available = await checkBeds24Availability(checkInDate, checkOutDate, token);
    if (!available) {
      return NextResponse.json(
        { error: "Those dates are no longer available" },
        { status: 409 }
      );
    }
  } else {
    // Fallback: local database
    const pendingCutoff = new Date(Date.now() - 30 * 60 * 1000);
    const overlap = await prisma.booking.findFirst({
      where: {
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
  }

  // ── Pricing ─────────────────────────────────────────────────────────────────
  const pricingCfgs = await prisma.siteConfig.findMany({
    where: { key: { in: ["nightly_rate", "rate_source", "rate_modifier_pct"] } },
  });
  const pc = Object.fromEntries(pricingCfgs.map((c) => [c.key, c.value]));
  const rateSource = pc.rate_source ?? "flat";
  const modifierFactor = 1 + parseFloat(pc.rate_modifier_pct ?? "0") / 100;
  const roundToNearest10 = (pence: number) => Math.round(pence / 1000) * 1000;

  let totalAmount: number;

  if (rateSource === "beds24" && process.env.BEDS24_API_KEY && process.env.BEDS24_ROOM_ID) {
    const token = await getBeds24Token();
    if (!token) {
      return NextResponse.json({ error: "Could not fetch pricing" }, { status: 502 });
    }
    const calRes = await fetch(
      `https://api.beds24.com/v2/inventory/rooms/calendar?roomId=${process.env.BEDS24_ROOM_ID}&startDate=${fmt(checkInDate)}&endDate=${fmt(checkOutDate)}`,
      { headers: { token } }
    );
    const calData = calRes.ok
      ? (await calRes.json() as { data?: { date: string; price?: number }[] })
      : null;
    const dayPrices = calData?.data ?? [];

    if (dayPrices.length > 0) {
      totalAmount = dayPrices.slice(0, nights).reduce((sum, day) => {
        const pence = Math.round((day.price ?? 0) * 100);
        return sum + roundToNearest10(pence * modifierFactor);
      }, 0);
    } else {
      // Beds24 returned no prices — fall back to flat rate
      const baseRate = Math.round(parseFloat(pc.nightly_rate ?? "100") * 100);
      totalAmount = nights * roundToNearest10(baseRate * modifierFactor);
    }
  } else {
    const baseRate = Math.round(parseFloat(pc.nightly_rate ?? "100") * 100);
    totalAmount = nights * roundToNearest10(baseRate * modifierFactor);
  }

  const platformFee = Math.round(totalAmount * 0.04) + 100; // 4% + £1
  // Estimate Stripe UK domestic processing fee (1.5% + 20p).
  // Adding this to application_fee_amount means it comes out of the host’s payout
  // rather than the platform’s cut, so the platform always nets exactly 4% + £1.
  const stripeFeeEstimate = Math.round(totalAmount * 0.015) + 20;
  const applicationFee = platformFee + stripeFeeEstimate;

  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Payment is not configured yet" }, { status: 503 });
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

  // Build PaymentIntent options
  const piOptions: Stripe.PaymentIntentCreateParams = {
    amount: totalAmount,
    currency: "gbp",
    metadata: {
      checkIn: checkInDate.toISOString(),
      checkOut: checkOutDate.toISOString(),
      guestEmail,
      nights: String(nights),
    },
  };

  // Attach Connect application fee if a connected account is configured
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
    // Never forward raw Stripe errors (they can contain internal account IDs)
    return NextResponse.json(
      { error: "Payment could not be initialised. Please try again or contact us." },
      { status: 502 }
    );
  }

  const booking = await prisma.booking.create({
    data: {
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
