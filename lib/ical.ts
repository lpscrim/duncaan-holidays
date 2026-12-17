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
    const match = s.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/);
    if (!match) return new Date(NaN);

    const [, year, month, day, hours, minutes, seconds, tz] = match;
    if (tz === "Z") {
      return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hours), Number(minutes), Number(seconds)));
    }

    return new Date(Number(year), Number(month) - 1, Number(day), Number(hours), Number(minutes), Number(seconds));
  }

  const dateOnly = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (!dateOnly) return new Date(NaN);

  const [, year, month, day] = dateOnly;
  return new Date(Number(year), Number(month) - 1, Number(day));
}

export function formatDateForInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateInput(value: string): Date {
  const trimmed = value.trim();
  if (!trimmed) return new Date(NaN);

  const dateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return new Date(Number(year), Number(month) - 1, Number(day));
  }

  return new Date(trimmed);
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
 * Throws if it can't be read: treating that as "no bookings" would show every
 * date as free.
 */
async function fetchOneFeed(url: string, fresh: boolean): Promise<BlockedRange[]> {
  const res = await fetch(url, {
    // Cache for 15 minutes — cheap and avoids hammering Airbnb/Booking.com
    ...(fresh ? { cache: "no-store" } : { next: { revalidate: 900 } }),
    signal: AbortSignal.timeout(8000),
  } as RequestInit & { next?: { revalidate?: number } });
  if (!res.ok) throw new Error(`iCal feed returned ${res.status}`);
  const text = await res.text();
  if (!text.includes("BEGIN:VCALENDAR")) {
    // An error page may have been cached, so check the real feed before giving up.
    if (!fresh) return fetchOneFeed(url, true);
    throw new Error("iCal feed is not a calendar");
  }
  return parseICal(text);
}

/**
 * Fetch all iCal URLs for a property and merge the blocked ranges.
 * Throws if any feed can't be read.
 * @param icalUrls JSON string containing an array of URL strings.
 * @param options.fresh Skip the 15-minute cache.
 */
export async function getBlockedRangesFromICal(
  icalUrls: string,
  { fresh = false }: { fresh?: boolean } = {}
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

  const results = await Promise.all(validUrls.map((url) => fetchOneFeed(url, fresh)));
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
