import { prisma } from "@/lib/prisma";
import { getBlockedRanges } from "@/lib/availability";
import { formatDateForInput } from "@/lib/ical";
import { NextRequest, NextResponse } from "next/server";

/**
 * GET /api/bookings/[propertySlug]/blocked-dates
 *
 * Returns an array of { checkIn, checkOut } objects representing unavailable ranges
 * for the given property. Sources:
 *  1. iCal feeds configured on the property (external channels: Airbnb, Booking.com, …)
 *  2. Local confirmed/recent-pending direct bookings
 *
 * Returns 503 if a feed can't be read, so guests aren't shown booked dates as free.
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

  let blocked;
  try {
    blocked = await getBlockedRanges(property);
  } catch (error) {
    console.error(`Could not check availability for ${propertySlug}`, error);
    return NextResponse.json({ error: "Could not check availability" }, { status: 503 });
  }

  // Send plain YYYY-MM-DD dates so they don't shift by a day in the guest's time zone.
  const all = blocked.map((r) => ({
    checkIn: formatDateForInput(r.checkIn),
    checkOut: formatDateForInput(r.checkOut),
  }));

  return NextResponse.json(all);
}
