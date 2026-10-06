"use client";

import { DayPicker } from "react-day-picker";
import type { DateRange } from "react-day-picker";
import { parseDateInput } from "@/lib/ical";

interface BookingCalendarProps {
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
  blockedRanges: { checkIn: string; checkOut: string }[];
  minNights?: number;
  numberOfMonths?: number;
  compact?: boolean;
}

export default function BookingCalendar({
  selected,
  onSelect,
  blockedRanges,
  minNights = 1,
  numberOfMonths = 2,
  compact = false,
}: BookingCalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const maxBookingDate = new Date(today);
  maxBookingDate.setFullYear(maxBookingDate.getFullYear() + 2);

  const normalizeBlockedRange = (checkIn: string, checkOut: string) => {
    const from = parseDateInput(checkIn);
    const to = parseDateInput(checkOut);
    const normalizedTo = new Date(to.getFullYear(), to.getMonth(), to.getDate());
    normalizedTo.setDate(normalizedTo.getDate() - 1);
    return { from: new Date(from.getFullYear(), from.getMonth(), from.getDate()), to: normalizedTo };
  };

  const disabled = [
    { before: today },
    { after: maxBookingDate },
    ...blockedRanges.map(({ checkIn, checkOut }) => normalizeBlockedRange(checkIn, checkOut)),
  ];

  const firstBlockedMonth = blockedRanges.length
    ? new Date(new Date(blockedRanges[0].checkIn).getFullYear(), new Date(blockedRanges[0].checkIn).getMonth(), 1)
    : today;

  return (
    <div className="flex flex-col items-center">
      <div
        className={`w-full rounded-md border border-border bg-secondary/40 flex justify-center ${compact ? "py-4 px-2" : "py-8 px-8"}`}
        style={{ minHeight: compact ? "auto" : "22rem" }}
      >
        <DayPicker
          mode="range"
          selected={selected}
          onSelect={onSelect}
          disabled={disabled}
          defaultMonth={firstBlockedMonth}
          numberOfMonths={numberOfMonths}
          showOutsideDays
          fixedWeeks
        />
      </div>
      {/* {minNights > 1 && (
        <p className="text-sm text-muted text-center mt-1 ">
          Minimum stay: {minNights} nights
        </p>
      )} */}
    </div>
  );
}
