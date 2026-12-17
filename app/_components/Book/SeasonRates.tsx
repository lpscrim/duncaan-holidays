import { formatPence, formatSeasonMonths, type SeasonPricing } from "@/lib/seasonPricing";

/** Low and high season nightly rates. Inherits its text colour from the parent. */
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

  if (rows.length === 0) return null;

  return (
    <dl className={`grid grid-cols-2 gap-4 ${className}`}>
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
    </dl>
  );
}
