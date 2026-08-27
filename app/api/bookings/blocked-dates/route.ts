import { prisma } from "@/lib/prisma";
import { getBlockedRangesFromICal } from "@/lib/ical";
import { NextRequest, NextResponse } from "next/server";

// Pending bookings older than this are considered abandoned and do not block dates
const PENDING_TTL_MINUTES = 30;

/**
 * GET /api/bookings/blocked-dates?property=park-house
 *
 * Legacy endpoint kept for backward compatibility.
 * Prefer /api/bookings/[propertySlug]/blocked-dates for new code.
 */
export async function GET(req: NextRequest) {
  const propertySlug = req.nextUrl.searchParams.get("property");

  if (propertySlug) {
    const property = await prisma.property.findUnique({ where: { slug: propertySlug } });
    if (!property) return NextResponse.json([]);

    const icalRanges = await getBlockedRangesFromICal(property.icalUrls);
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
    return NextResponse.json([
      ...icalRanges.map((r) => ({ checkIn: r.checkIn, checkOut: r.checkOut })),
      ...localBookings,
    ]);
  }

  // Fallback: return local bookings with no property filter (legacy)
  const cutoff = new Date(Date.now() - PENDING_TTL_MINUTES * 60 * 1000);
  const bookings = await prisma.booking.findMany({
    where: {
      OR: [
        { status: "confirmed" },
        { status: "pending", createdAt: { gte: cutoff } },
      ],
    },
    select: { checkIn: true, checkOut: true },
  });
  return NextResponse.json(bookings);
}
