import { prisma } from "@/lib/prisma";
import { getBlockedRangesFromICal, type BlockedRange } from "@/lib/ical";

// Pending bookings older than this are considered abandoned and do not block dates
const PENDING_TTL_MINUTES = 30;

/**
 * Every unavailable range for a property: its iCal feeds (Airbnb etc.) plus any
 * local bookings. Throws if a feed can't be read, so callers never mistake
 * "couldn't check" for "available".
 */
export async function getBlockedRanges(
  property: { id: string; icalUrls: string },
  options?: { fresh?: boolean }
): Promise<BlockedRange[]> {
  const cutoff = new Date(Date.now() - PENDING_TTL_MINUTES * 60 * 1000);
  const [icalRanges, localBookings] = await Promise.all([
    getBlockedRangesFromICal(property.icalUrls, options),
    prisma.booking.findMany({
      where: {
        propertyId: property.id,
        OR: [
          { status: "confirmed" },
          { status: "pending", createdAt: { gte: cutoff } },
        ],
      },
      select: { checkIn: true, checkOut: true },
    }),
  ]);
  return [...icalRanges, ...localBookings];
}
