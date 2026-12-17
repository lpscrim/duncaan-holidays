import type { DateRange } from "react-day-picker";
import { formatPence, hasRates, quoteStay, type SeasonPricing } from "@/lib/seasonPricing";

const plural = (n: number) => `${n} night${n !== 1 ? "s" : ""}`;

/** Price breakdown and total for the selected dates. */
export default function StayTotal({
  range,
  pricing,
}: {
  range: DateRange | undefined;
  pricing: SeasonPricing;
}) {
  const quote = hasRates(pricing) && range?.from && range?.to ? quoteStay(range.from, range.to, pricing) : null;

  return (
    <div aria-live="polite">
      {quote && quote.nights > 0 && (
        <div className="mt-3 space-y-1 border-t border-border pt-3 text-sm text-foreground/80">
          {quote.lowNights > 0 && (
            <div className="flex justify-between gap-4">
              <span>Low season: {plural(quote.lowNights)} × {formatPence(pricing.low)}</span>
              <span>{formatPence(quote.lowNights * pricing.low)}</span>
            </div>
          )}
          {quote.highNights > 0 && (
            <div className="flex justify-between gap-4">
              <span>High season: {plural(quote.highNights)} × {formatPence(pricing.high)}</span>
              <span>{formatPence(quote.highNights * pricing.high)}</span>
            </div>
          )}
          {quote.unpricedNights > 0 ? (
            <p className="font-medium text-foreground">
              {quote.unpricedNights === quote.nights
                ? "Price on request for these dates. Send an enquiry and we’ll confirm the total."
                : `${plural(quote.unpricedNights)} priced on request. Send an enquiry and we’ll confirm the total.`}
            </p>
          ) : (
            <div className="flex justify-between gap-4 text-base font-semibold text-foreground">
              <span>Total for {plural(quote.nights)}</span>
              <span>{formatPence(quote.total)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
