import { prisma } from "@/lib/prisma";
import { getBlockedRangesFromICal } from "@/lib/ical";
import { NextRequest, NextResponse } from "next/server";

// Pending bookings older than this are considered abandoned and do not block dates
const PENDING_TTL_MINUTES = 30;

/**
 * GET /api/bookings/[propertySlug]/blocked-dates
 *
 * Returns an array of { checkIn, checkOut } objects representing unavailable ranges
 * for the given property. Sources:
 *  1. iCal feeds configured on the property (external channels: Airbnb, Booking.com, …)
 *  2. Local confirmed/recent-pending direct bookings
 */
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ propertySlug: string }> }
) {
  const { propertySlug } = await params;

  const property = await prisma.property.findUnique({
    where: { slug: propertySlug },
  });

  if (!property) {
    return NextResponse.json({ error: "Property not found" }, { status: 404 });
  }

  // 1. iCal blocked ranges (cached 15 min by Next.js fetch)
  const icalRanges = await getBlockedRangesFromICal(property.icalUrls);

  // 2. Local bookings for this property
  const cutoff = new Date(Date.now() - PENDING_TTL_MINUTES * 60 * 1000);
  const localBookings = await prisma.booking.findMany({
    where: {
      propertyId: property.id,
      OR: [
        { status: "confirmed" },
        { status: "pending", createdAt: { gte: cutoff } },
      ],
    },
    select: { checkIn: true, checkOut: true },
  });

  const all = [
    ...icalRanges.map((r) => ({ checkIn: r.checkIn, checkOut: r.checkOut })),
    ...localBookings,
  ];

  return NextResponse.json(all);
}
