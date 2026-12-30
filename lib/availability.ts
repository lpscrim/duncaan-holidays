import { getBlockedRangesFromICal, type BlockedRange } from "@/lib/ical";

/**
 * Every unavailable range for a property, from its iCal feeds (Airbnb etc.).
 * Throws if a feed can't be read, so callers never mistake "couldn't check"
 * for "available".
 */
export async function getBlockedRanges(
  property: { icalUrls: string },
  options?: { fresh?: boolean }
): Promise<BlockedRange[]> {
  return getBlockedRangesFromICal(property.icalUrls, options);
}
