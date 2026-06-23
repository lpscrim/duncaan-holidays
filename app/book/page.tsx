import { prisma } from "@/lib/prisma";
import BookingForm from "@/components/Book/BookingForm";

export const metadata = {
  title: "Book Your Stay",
};

const roundToNearest10 = (pence: number) => Math.round(pence / 1000) * 1000;

async function getEffectiveMinNights(source: string, appDefault: number): Promise<number> {
  if (source !== "beds24" || !process.env.BEDS24_API_KEY || !process.env.BEDS24_ROOM_ID) {
    return appDefault;
  }
  try {
    const tokenRes = await fetch("https://api.beds24.com/v2/authentication/token", {
      headers: { refreshToken: process.env.BEDS24_API_KEY },
    });
    if (!tokenRes.ok) return appDefault;
    const { token } = await tokenRes.json() as { token: string };

    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch(
      `https://api.beds24.com/v2/inventory/rooms/availability?roomId=${process.env.BEDS24_ROOM_ID}&startDate=${today}&endDate=${today}`,
      { headers: { token } }
    );
    if (!res.ok) return appDefault;
    const data = await res.json() as { data?: { minStay?: number }[] };
    return data.data?.[0]?.minStay ?? appDefault;
  } catch {
    return appDefault;
  }
}

export default async function BookPage() {
  const configs = await prisma.siteConfig.findMany({
    where: {
      key: { in: ["nightly_rate", "rate_source", "rate_modifier_pct", "min_nights_source", "min_nights"] },
    },
  });
  const c = Object.fromEntries(configs.map((cfg) => [cfg.key, cfg.value]));

  const rateSource = c.rate_source ?? "flat";
  const modifierFactor = 1 + parseFloat(c.rate_modifier_pct ?? "0") / 100;
  const baseRatePence = Math.round(parseFloat(c.nightly_rate ?? "100") * 100);
  // Effective flat rate shown on page (modifier applied, rounded to nearest £10)
  const effectiveNightlyRate = roundToNearest10(baseRatePence * modifierFactor) / 100;

  const appMinNights = parseInt(c.min_nights ?? "1") || 1;
  const minNights = await getEffectiveMinNights(c.min_nights_source ?? "app", appMinNights);

  return (
    <main className="min-h-screen bg-[--color-accent]/30 py-32 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Book Your Stay</h1>
        <p className="text-gray-600 mb-8">
          From <span className="font-semibold">£{effectiveNightlyRate.toFixed(0)}</span> / night
          {minNights > 1 && (
            <> · <span className="font-semibold">{minNights} night</span> minimum</>
          )}
        </p>
        <BookingForm
          nightlyRate={effectiveNightlyRate}
          rateSource={rateSource}
          minNights={minNights}
        />
      </div>
    </main>
  );
}
