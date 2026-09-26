"use client";

import { DayPicker } from "react-day-picker";
import type { DateRange } from "react-day-picker";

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

  const toLocalDate = (value: Date) =>
    new Date(value.getFullYear(), value.getMonth(), value.getDate());

  const normalizeBlockedRange = (checkIn: string, checkOut: string) => {
    const from = toLocalDate(new Date(checkIn));
    const to = toLocalDate(new Date(checkOut));
    to.setDate(to.getDate() - 1);
    return { from, to };
  };

  const disabled = [
    { before: today },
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
      {minNights > 1 && (
        <p className="text-xs text-muted text-center mt-1 ">
          Minimum stay: {minNights} nights
        </p>
      )}
    </div>
  );
}
