/**
 * Seasonal (low / high) nightly pricing.
 *
 * Stored per property as JSON in SiteConfig under `{slug}_season_pricing`, and
 * edited from the property's admin page. Each night is priced by the month it
 * falls in, so a stay that crosses seasons is split between both rates.
 */

export type Season = "low" | "high";

export interface SeasonPricing {
  /** Nightly rates in pence. 0 = not set. */
  low: number;
  high: number;
  /** Season for each month, January first. null = closed to guests. */
  months: (Season | null)[];
}

export interface StayQuote {
  nights: number;
  lowNights: number;
  highNights: number;
  /** Nights in a month with no season, or whose season has no rate yet. */
  unpricedNights: number;
  /** Total in pence for the priced nights only. */
  total: number;
}

export const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Low: Mar, Apr, Sep, Oct. High: May to Aug. Nov to Feb: closed. */
export const DEFAULT_SEASON_MONTHS: (Season | null)[] = [
  null, null, "low", "low", "high", "high", "high", "high", "low", "low", null, null,
];

export const seasonPricingKey = (propertySlug: string) => `${propertySlug}_season_pricing`;

const toPence = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.round(value) : 0;

/** Coerce untrusted input into a valid SeasonPricing. */
export function normaliseSeasonPricing(input: unknown): SeasonPricing {
  const data = (input && typeof input === "object" ? input : {}) as Partial<SeasonPricing>;
  const months = Array.isArray(data.months) && data.months.length === 12
    ? data.months.map((m) => (m === "low" || m === "high" ? m : null))
    : [...DEFAULT_SEASON_MONTHS];
  return { low: toPence(data.low), high: toPence(data.high), months };
}

export function parseSeasonPricing(raw: string | undefined): SeasonPricing {
  try {
    return normaliseSeasonPricing(JSON.parse(raw || "{}"));
  } catch {
    return normaliseSeasonPricing({});
  }
}

export const hasRates = (pricing: SeasonPricing) => pricing.low > 0 || pricing.high > 0;

/** A property's seasons and closed months, whether or not its rates are set yet. */
export const getPropertySeasons = (config: Record<string, string>, propertySlug: string) =>
  parseSeasonPricing(config[seasonPricingKey(propertySlug)]);

/** A property's pricing for guests, or undefined until at least one rate is set. */
export function getSeasonPricing(
  config: Record<string, string>,
  propertySlug: string
): SeasonPricing | undefined {
  const pricing = getPropertySeasons(config, propertySlug);
  return hasRates(pricing) ? pricing : undefined;
}

/** Price every night from check-in up to (not including) check-out. */
export function quoteStay(checkIn: Date, checkOut: Date, pricing: SeasonPricing): StayQuote {
  const quote: StayQuote = { nights: 0, lowNights: 0, highNights: 0, unpricedNights: 0, total: 0 };
  const night = new Date(checkIn.getFullYear(), checkIn.getMonth(), checkIn.getDate());
  const end = new Date(checkOut.getFullYear(), checkOut.getMonth(), checkOut.getDate());

  // Step by calendar day so clock changes can't add or drop a night.
  for (; night < end; night.setDate(night.getDate() + 1)) {
    const season = pricing.months[night.getMonth()];
    const rate = season ? pricing[season] : 0;
    quote.nights++;
    if (!season || rate === 0) quote.unpricedNights++;
    else if (season === "low") quote.lowNights++;
    else quote.highNights++;
    quote.total += rate;
  }
  return quote;
}

export function formatPence(pence: number): string {
  return `£${(pence / 100).toLocaleString("en-GB", {
    minimumFractionDigits: pence % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Nightly rates in use, e.g. "£330–£370 per night". Undefined when none are set. */
export function formatPriceRange(pricing: SeasonPricing | undefined): string | undefined {
  if (!pricing) return undefined;
  const rates = (["low", "high"] as const)
    .filter((season) => pricing[season] > 0 && pricing.months.includes(season))
    .map((season) => pricing[season])
    .sort((a, b) => a - b);
  if (rates.length === 0) return undefined;
  const [min, max] = [rates[0], rates[rates.length - 1]];
  return `${min === max ? formatPence(min) : `${formatPence(min)}–${formatPence(max)}`} per night`;
}

/** e.g. "Mar–Apr, Sep–Oct". Runs carry over the year end: "Nov–Feb". */
export function formatSeasonMonths(months: (Season | null)[], season: Season | null): string {
  if (months.every((m) => m === season)) return "all year";
  const runs: string[] = [];
  for (let start = 0; start < 12; start++) {
    if (months[start] !== season || months[(start + 11) % 12] === season) continue;
    let end = start;
    while (months[(end + 1) % 12] === season) end = (end + 1) % 12;
    runs.push(start === end ? MONTH_NAMES[start] : `${MONTH_NAMES[start]}–${MONTH_NAMES[end]}`);
  }
  return runs.join(", ");
}
