"use client";

import { useSyncExternalStore } from "react";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";
import type { DateRange } from "react-day-picker";
import type { AvailabilityStatus } from "@/lib/useBlockedDates";
import BookingCalendar from "./BookingCalendar";

interface DateRangeFieldProps {
  selected: DateRange | undefined;
  onSelect: (range: DateRange | undefined) => void;
  blockedRanges: { checkIn: string; checkOut: string }[];
  minNights?: number;
  status?: AvailabilityStatus;
  onRetry?: () => void;
  disabled?: boolean;
}

const WIDE_SCREEN = "(min-width: 768px)";

function useIsWideScreen() {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(WIDE_SCREEN);
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia(WIDE_SCREEN).matches,
    () => false,
  );
}

const formatDay = (date: Date | undefined) =>
  date?.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) ?? "Add date";

const countNights = (range: DateRange | undefined) =>
  range?.from && range.to
    ? Math.round((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24))
    : 0;

/** A slim check-in / check-out field that opens the booking calendar in a popover. */
export default function DateRangeField({
  selected,
  onSelect,
  minNights = 1,
  disabled = false,
  ...calendarProps
}: DateRangeFieldProps) {
  const isWide = useIsWideScreen();

  return (
    <Popover>
      <PopoverButton
        disabled={disabled}
        className="flex w-full cursor-pointer items-center rounded-md border border-border bg-background text-left text-foreground transition hover:border-foreground/30 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="flex-1 px-3.5 py-2">
          <span className="block text-xs text-foreground/70">Check-in</span>{" "}
          <span className="block text-base font-medium">{formatDay(selected?.from)}</span>
        </span>
        <span className="flex-1 border-l border-border px-3.5 py-2">
          <span className="block text-xs text-foreground/70">Check-out</span>{" "}
          <span className="block text-base font-medium">{formatDay(selected?.to)}</span>
        </span>
        <CalendarDaysIcon aria-hidden="true" className="mr-3.5 size-5 shrink-0 text-foreground/70" />
      </PopoverButton>

      <PopoverPanel
        transition
        anchor={{ to: "bottom start", gap: 8, padding: 8 }}
        data-lenis-prevent
        className="calendar-popover z-[10000] rounded-md border border-border bg-background p-3 shadow-[0_15px_40px_rgba(15,23,42,0.2)] transition duration-150 ease-out data-closed:opacity-0"
      >
        {({ close }) => (
          <>
            <BookingCalendar
              {...calendarProps}
              selected={selected}
              onSelect={(range) => {
                const nights = countNights(range);
                // Clicking the check-in day again isn't a stay: keep waiting for a check-out
                onSelect(range && nights === 0 ? { from: range.from, to: undefined } : range);
                if (nights > 0 && nights >= minNights) close();
              }}
              minNights={minNights}
              numberOfMonths={isWide ? 2 : 1}
            />
            {minNights > 1 && (
              <p className="mt-2 text-center text-sm text-foreground/80">
                Minimum stay: {minNights} nights
              </p>
            )}
          </>
        )}
      </PopoverPanel>
    </Popover>
  );
}
