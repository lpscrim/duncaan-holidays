import { prisma } from "@/lib/prisma";
import { getBlockedRangesFromICal } from "@/lib/ical";
import { NextRequest, NextResponse } from "next/server";

// Pending bookings older than this are considered abandoned and do not block dates
const PENDING_TTL_MINUTES = 30;

/**
 * GET /api/bookings/blocked-dates?property=cottage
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

// Pending bookings older than this are considered abandoned and do not block dates
const PENDING_TTL_MINUTES = 30;

// How many months ahead to fetch availability from Beds24
const FETCH_MONTHS_AHEAD = 12;

type BlockedRange = { checkIn: Date; checkOut: Date };

async function getBlockedDatesFromBeds24(): Promise<BlockedRange[]> {
  const apiKey = process.env.BEDS24_API_KEY;
  const roomId = process.env.BEDS24_ROOM_ID;
  if (!apiKey || !roomId) return [];

  // Get a fresh auth token using the refresh token
  const tokenRes = await fetch("https://api.beds24.com/v2/authentication/token", {
    method: "GET",
    headers: { refreshToken: apiKey },
  });
  if (!tokenRes.ok) return [];
  const { token } = await tokenRes.json() as { token: string };

  const startDate = new Date();
  const endDate = new Date();
  endDate.setMonth(endDate.getMonth() + FETCH_MONTHS_AHEAD);

  const fmt = (d: Date) => d.toISOString().slice(0, 10);

  const res = await fetch(
    `https://api.beds24.com/v2/inventory/rooms/availability?roomId=${roomId}&startDate=${fmt(startDate)}&endDate=${fmt(endDate)}`,
    { headers: { token } }
  );
  if (!res.ok) return [];

  const data = await res.json() as { data?: { date: string; available: number }[] };
  const days = data.data ?? [];

  // Convert unavailable individual days into contiguous blocked ranges
  const blocked: BlockedRange[] = [];
  let rangeStart: string | null = null;
  let prevDate: string | null = null;

  for (const day of days) {
    if (day.available === 0) {
      if (!rangeStart) rangeStart = day.date;
      prevDate = day.date;
    } else {
      if (rangeStart && prevDate) {
        // checkOut = day after last blocked day (guests depart that morning)
        const checkOut = new Date(prevDate);
        checkOut.setDate(checkOut.getDate() + 1);
        blocked.push({ checkIn: new Date(rangeStart), checkOut });
      }
      rangeStart = null;
      prevDate = null;
    }
  }
  // Close any open range at end of window
  if (rangeStart && prevDate) {
    const checkOut = new Date(prevDate);
    checkOut.setDate(checkOut.getDate() + 1);
    blocked.push({ checkIn: new Date(rangeStart), checkOut });
  }

  return blocked;
}

export async function GET() {
  // If Beds24 is configured, use it as the source of truth
  if (process.env.BEDS24_API_KEY && process.env.BEDS24_ROOM_ID) {
    const blocked = await getBlockedDatesFromBeds24();
    return NextResponse.json(blocked.map((b) => ({
      checkIn: b.checkIn,
      checkOut: b.checkOut,
    })));
  }

  // Fallback: local database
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
