"use client";

import { useCallback, useEffect, useState } from "react";

export type AvailabilityStatus = "loading" | "ready" | "failed";

/** Loads a property's unavailable dates and reports whether they could be checked. */
export function useBlockedDates(propertySlug?: string) {
  const [blockedRanges, setBlockedRanges] = useState<{ checkIn: string; checkOut: string }[]>([]);
  const [status, setStatus] = useState<AvailabilityStatus>(propertySlug ? "loading" : "ready");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!propertySlug) return;
    let ignore = false;

    fetch(`/api/bookings/${propertySlug}/blocked-dates`)
      .then((r) => {
        if (!r.ok) throw new Error(`Availability check failed (${r.status})`);
        return r.json();
      })
      .then((ranges) => {
        if (ignore) return;
        setBlockedRanges(ranges);
        setStatus("ready");
      })
      .catch(() => {
        if (!ignore) setStatus("failed");
      });

    return () => {
      ignore = true;
    };
  }, [propertySlug, attempt]);

  const reload = useCallback(() => {
    setStatus("loading");
    setAttempt((n) => n + 1);
  }, []);

  return { blockedRanges, status, reload };
}
