/**
 * iCal availability helper.
 *
 * Fetches one or more iCal feed URLs and returns blocked date ranges.
 * Results are cached by Next.js fetch for 15 minutes to avoid hammering
 * external calendars while still staying reasonably fresh.
 */

export type BlockedRange = { checkIn: Date; checkOut: Date };

/** Parse a compact iCal date string into a JS Date. */
function parseICalDate(raw: string): Date {
  const s = raw.trim().replace(/^[^:]*:/, ""); // strip "DTSTART;TZID=...:YYYYMMDD" prefix if present
  if (s.includes("T")) {
    // Date-time: YYYYMMDDTHHmmssZ or YYYYMMDDTHHmmss
    return new Date(
      s.replace(
        /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/,
        "$1-$2-$3T$4:$5:$6$7"
      )
    );
  }
  // Date-only: YYYYMMDD
  return new Date(s.replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3"));
}

/** Parse an iCal text body into a list of blocked date ranges. */
export function parseICal(text: string): BlockedRange[] {
  const lines = text
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    // Unfold continuation lines (lines starting with whitespace)
    .replace(/\n[ \t]/g, "")
    .split("\n");

  const ranges: BlockedRange[] = [];
  let inEvent = false;
  let dtstart: string | null = null;
  let dtend: string | null = null;

  for (const raw of lines) {
    const line = raw.trim();
    if (line === "BEGIN:VEVENT") {
      inEvent = true;
      dtstart = null;
      dtend = null;
    } else if (line === "END:VEVENT") {
      if (inEvent && dtstart && dtend) {
        try {
          const checkIn = parseICalDate(dtstart);
          const checkOut = parseICalDate(dtend);
          if (!isNaN(checkIn.getTime()) && !isNaN(checkOut.getTime())) {
            ranges.push({ checkIn, checkOut });
          }
        } catch {
          // Malformed event — skip it
        }
      }
      inEvent = false;
    } else if (inEvent) {
      // Match DTSTART and DTEND (with or without parameters like ;TZID=...)
      if (/^DTSTART/i.test(line)) dtstart = line;
      else if (/^DTEND/i.test(line)) dtend = line;
    }
  }

  return ranges;
}

/**
 * Fetch and parse a single iCal URL.
 * Returns an empty array on any error so a bad feed never breaks the booking flow.
 */
async function fetchOneFeed(url: string): Promise<BlockedRange[]> {
  try {
    const res = await fetch(url, {
      // Cache for 15 minutes — cheap and avoids hammering Airbnb/Booking.com
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      next: { revalidate: 900 },
    } as RequestInit & { next?: { revalidate?: number } });
    if (!res.ok) return [];
    const text = await res.text();
    return parseICal(text);
  } catch {
    return [];
  }
}

/**
 * Fetch all iCal URLs for a property and merge the blocked ranges.
 * @param icalUrls JSON string containing an array of URL strings.
 */
export async function getBlockedRangesFromICal(
  icalUrls: string
): Promise<BlockedRange[]> {
  let urls: string[];
  try {
    urls = JSON.parse(icalUrls) as string[];
    if (!Array.isArray(urls)) return [];
  } catch {
    return [];
  }

  const validUrls = urls.filter((u) => typeof u === "string" && u.startsWith("http"));
  if (validUrls.length === 0) return [];

  const results = await Promise.all(validUrls.map(fetchOneFeed));
  return results.flat();
}

/**
 * Check whether a given date range is fully available based on iCal feeds.
 * Returns true when there is no overlap with any blocked range.
 */
export function isAvailable(
  checkIn: Date,
  checkOut: Date,
  blocked: BlockedRange[]
): boolean {
  for (const b of blocked) {
    // Two ranges overlap when one starts before the other ends
    if (checkIn < b.checkOut && checkOut > b.checkIn) {
      return false;
    }
  }
  return true;
}
