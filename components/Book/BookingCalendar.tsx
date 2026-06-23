"use client";

import { DayPicker } from "react-day-picker";
import type { DateRange } from "react-day-picker";

interface BookingCalendarProps {
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
  blockedRanges: { checkIn: string; checkOut: string }[];
  minNights?: number;
}

export default function BookingCalendar({
  selected,
  onSelect,
  blockedRanges,
  minNights = 1,
}: BookingCalendarProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const disabled = [
    { before: today },
    ...blockedRanges.map(({ checkIn, checkOut }) => ({
      from: new Date(checkIn),
      to: new Date(checkOut),
    })),
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="w-full bg-white py-8 px-8 rounded-lg flex justify-center" style={{ minHeight: "22rem" }}>
        <DayPicker
          mode="range"
          selected={selected}
          onSelect={onSelect}
          disabled={disabled}
          numberOfMonths={2}
          showOutsideDays
          fixedWeeks
        />
      </div>
      {minNights > 1 && (
        <p className="text-xs text-gray-500 text-center mt-1 ">
          Minimum stay: {minNights} nights
        </p>
      )}
    </div>
  );
}
