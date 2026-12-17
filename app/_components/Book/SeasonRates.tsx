import { formatPence, formatSeasonMonths, type SeasonPricing } from "@/lib/seasonPricing";

/** Low and high season nightly rates, and any closed months. Inherits its text colour from the parent. */
export default function SeasonRates({
  pricing,
  className = "",
}: {
  pricing: SeasonPricing;
  className?: string;
}) {
  const rows = (
    [
      { season: "low", label: "Low season" },
      { season: "high", label: "High season" },
    ] as const
  ).filter(({ season }) => pricing[season] > 0 && pricing.months.includes(season));

  const closed = formatSeasonMonths(pricing.months, null);

  if (rows.length === 0 && !closed) return null;

  return (
    <dl className={`grid grid-cols-2 gap-x-4 gap-y-3 ${className}`}>
      {rows.map(({ season, label }) => (
        <div key={season}>
          <dt className="text-sm font-semibold">{label}</dt>
          <dd>
            <span className="text-lg font-semibold">{formatPence(pricing[season])}</span>
            <span className="text-sm"> / night</span>
            <span className="block text-sm opacity-80">
              {formatSeasonMonths(pricing.months, season)}
            </span>
          </dd>
        </div>
      ))}
      {closed && (
        <div className="col-span-2 flex gap-1 text-sm">
          <dt className="font-semibold">Closed</dt>
          <dd className="opacity-80">{closed}</dd>
        </div>
      )}
    </dl>
  );
}
