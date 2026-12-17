"use client";

import { DayPicker } from "react-day-picker";
import type { DateRange } from "react-day-picker";
import { formatDateForInput, parseDateInput } from "@/lib/ical";
import type { SeasonPricing } from "@/lib/seasonPricing";

interface BookingCalendarProps {
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
  blockedRanges: { checkIn: string; checkOut: string }[];
  minNights?: number;
  /** Season for each month; null months are closed. */
  seasonMonths?: SeasonPricing["months"];
  numberOfMonths?: number;
  compact?: boolean;
}

export default function BookingCalendar({
  selected,
  onSelect,
  blockedRanges,
  minNights = 1,
  seasonMonths,
  numberOfMonths = 2,
  compact = false,
}: BookingCalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const maxBookingDate = new Date(today);
  maxBookingDate.setMonth(maxBookingDate.getMonth() + 12);

  // Every night already taken. A booking's check-out day isn't one, so it stays free.
  const blockedNights = new Set<string>();
  for (const { checkIn, checkOut } of blockedRanges) {
    const end = parseDateInput(checkOut);
    for (const d = parseDateInput(checkIn); d < end; d.setDate(d.getDate() + 1)) {
      blockedNights.add(formatDateForInput(d));
    }
  }
  const isBlockedNight = (date: Date) =>
    seasonMonths?.[date.getMonth()] === null || blockedNights.has(formatDateForInput(date));

  // First taken night in [from, to), if any.
  const findBlockedNight = (from: Date, to: Date) => {
    for (const d = new Date(from); d < to; d.setDate(d.getDate() + 1)) {
      if (isBlockedNight(d)) return d;
    }
    return undefined;
  };

  // Once check-in is chosen, the day the next guest arrives
  // (or the property closes) can be used as check-out.
  const changeoverDay = selected?.from && findBlockedNight(selected.from, maxBookingDate);

  const disabled = [
    { before: today },
    { after: maxBookingDate },
    (date: Date) =>
      isBlockedNight(date) &&
      !(changeoverDay && formatDateForInput(date) === formatDateForInput(changeoverDay)),
  ];

  const handleSelect = (range: DateRange | undefined, clicked: Date) => {
    // A changeover day can only be a check-out, so never start a stay on it.
    if (range?.from && isBlockedNight(range.from)) return;
    // Never span a taken night: restart from the clicked day instead.
    if (range?.from && range.to && findBlockedNight(range.from, range.to)) {
      if (!isBlockedNight(clicked)) onSelect({ from: clicked, to: undefined });
      return;
    }
    onSelect(range);
  };

  // Open on the first month with a free night, skipping closed and fully booked ones.
  const firstFreeDay = new Date(today);
  while (firstFreeDay < maxBookingDate && isBlockedNight(firstFreeDay)) {
    firstFreeDay.setDate(firstFreeDay.getDate() + 1);
  }
  const firstFreeMonth = firstFreeDay < maxBookingDate ? firstFreeDay : today;

  return (
    <div className="flex flex-col items-center">
      <div
        className={`w-full rounded-md border border-border bg-secondary/40 flex justify-center ${compact ? "py-4 px-2" : "py-8 px-8"}`}
        style={{ minHeight: compact ? "auto" : "22rem" }}
      >
        <DayPicker
          mode="range"
          selected={selected}
          onSelect={handleSelect}
          disabled={disabled}
          excludeDisabled
          defaultMonth={firstFreeMonth}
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
