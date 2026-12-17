"use client";

import { useState, useTransition } from "react";
import { updateProperty } from "@/app/admin/properties/[slug]/actions";
import { MONTH_NAMES, type Season, type SeasonPricing } from "@/lib/seasonPricing";

interface Property {
  id: string;
  slug: string;
  name: string;
  type: string;
  isActive: boolean;
  icalUrls: string;
  latitude: number;
  longitude: number;
  nightlyRate: number;
  minNights: number;
  reviewsWidgetId: string;
  thingsToKnow: string;
}

const DEFAULT_THINGS_TO_KNOW = {
  cancellationPolicy: `Free cancellation up to 7 days before check-in. Cancellations within 7 days are charged at 50% of the booking total unless otherwise agreed.`,
  houseRules: `Check-in from 3pm and check-out by 10am. We kindly ask guests to keep noise to a minimum after 10pm and to respect the home as if it were their own.`,
  safety: `The property has smoke and carbon monoxide alarms, a fire extinguisher, and clear emergency instructions on arrival. Please follow the provided guidance and do not leave candles or open flames unattended.`,
};

export default function PropertyEditor({
  property,
  initialSeasonPricing,
}: {
  property: Property;
  initialSeasonPricing: SeasonPricing;
}) {
  const toPounds = (pence: number) => (pence > 0 ? String(pence / 100) : "");
  const [lowRate, setLowRate] = useState(toPounds(initialSeasonPricing.low));
  const [highRate, setHighRate] = useState(toPounds(initialSeasonPricing.high));
  const [seasonMonths, setSeasonMonths] = useState(initialSeasonPricing.months);
  const [name, setName] = useState(property.name);
  const [isActive] = useState(property.isActive);
  const [icalUrls, setIcalUrls] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(property.icalUrls) as unknown;
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });
  const [latitude, setLatitude] = useState(String(property.latitude ?? 57.5));
  const [longitude, setLongitude] = useState(String(property.longitude ?? -6.0));
  const [minNights, setMinNights] = useState(String(property.minNights));
  const [reviewsWidgetId, setReviewsWidgetId] = useState(property.reviewsWidgetId);
  const [thingsToKnow, setThingsToKnow] = useState<Record<string, string>>(() => {
    try {
      const parsed = JSON.parse(property.thingsToKnow || "{}") as Record<string, string>;
      return {
        cancellationPolicy: parsed.cancellationPolicy || DEFAULT_THINGS_TO_KNOW.cancellationPolicy,
        houseRules: parsed.houseRules || DEFAULT_THINGS_TO_KNOW.houseRules,
        safety: parsed.safety || DEFAULT_THINGS_TO_KNOW.safety,
        licenceNumber: parsed.licenceNumber || "",
        epcRating: parsed.epcRating || "",
      };
    } catch {
      return DEFAULT_THINGS_TO_KNOW;
    }
  });
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const isGroup = property.type === "group";

  const handleAddUrl = () => setIcalUrls((prev) => [...prev, ""]);
  const handleRemoveUrl = (i: number) =>
    setIcalUrls((prev) => prev.filter((_, idx) => idx !== i));
  const handleUrlChange = (i: number, val: string) =>
    setIcalUrls((prev) => prev.map((u, idx) => (idx === i ? val : u)));

  const handleSave = () => {
    startTransition(async () => {
      const validUrls = icalUrls.filter((u) => u.trim().startsWith("http"));
      await updateProperty(property.slug, {
        name: name.trim(),
        isActive,
        icalUrls: validUrls,
        latitude: parseFloat(latitude) || 57.5,
        longitude: parseFloat(longitude) || -6.0,
        minNights: parseInt(minNights) || 1,
        reviewsWidgetId: reviewsWidgetId.trim(),
        ...(!isGroup && {
          seasonPricing: {
            low: Math.round((parseFloat(lowRate) || 0) * 100),
            high: Math.round((parseFloat(highRate) || 0) * 100),
            months: seasonMonths,
          },
        }),
        thingsToKnow: {
          cancellationPolicy: thingsToKnow.cancellationPolicy.trim() || DEFAULT_THINGS_TO_KNOW.cancellationPolicy,
          houseRules: thingsToKnow.houseRules.trim() || DEFAULT_THINGS_TO_KNOW.houseRules,
          safety: thingsToKnow.safety.trim() || DEFAULT_THINGS_TO_KNOW.safety,
          licenceNumber: (thingsToKnow.licenceNumber ?? "").trim(),
          epcRating: (thingsToKnow.epcRating ?? "").trim(),
        },
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <div className="space-y-6">
      {/* Status */}
      {/*
      <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
        <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Status</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-strong">
              {isGroup ? "B&B section" : "Property"} is{" "}
              <span className={isActive ? "text-text-strong" : "text-text-subtle"}>
                {isActive ? "active" : "inactive"}
              </span>
            </p>
            {isGroup && (
              <p className="text-xs text-muted mt-1">
                Toggling this off hides all rooms from guests.
              </p>
            )}
          </div>
          <button
            type="button"
            role="switch"
            onClick={() => setIsActive((v) => !v)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              isActive ? "bg-primary" : "bg-surface-muted"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-accent shadow transition-transform ${
                isActive ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>
      */}

      {/* Name */}
      <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
        <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Details</h2>
        <div>
          <label className="block text-sm font-medium text-muted mb-1">Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-muted mb-1">URL Slug</label>
          <input
            type="text"
            value={`/${property.slug}`}
            readOnly
            className="w-full rounded-md border border-soft bg-surface-soft px-3 py-2 text-sm text-subtle cursor-not-allowed"
          />
          <p className="text-xs text-subtle mt-1">Slug cannot be changed after creation.</p>
        </div>
      </div>

      {/* Location */}
      {!isGroup && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Location</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-muted mb-1">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      )}

      {/* Booking rules (only for bookable properties/rooms, not groups) */}
      {!isGroup && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Booking</h2>
          <div className="max-w-xs">
            <div>
              <label className="block text-sm font-medium text-muted mb-1">
                Minimum Nights
              </label>
              <input
                type="number"
                min="1"
                value={minNights}
                onChange={(e) => setMinNights(e.target.value)}
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      )}

      {/* Seasonal pricing */}
      {!isGroup && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Seasonal pricing</h2>
            <p className="text-xs text-muted mt-1">
              Guests see these rates and a total for their dates. Leave both rates blank to hide prices.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 max-w-md">
            {[
              { id: "low-rate", label: "Low season (£ / night)", value: lowRate, onChange: setLowRate },
              { id: "high-rate", label: "High season (£ / night)", value: highRate, onChange: setHighRate },
            ].map(({ id, label, value, onChange }) => (
              <div key={id}>
                <label htmlFor={id} className="block text-sm font-medium text-muted mb-1">{label}</label>
                <input
                  id={id}
                  type="number"
                  min="0"
                  step="0.01"
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            ))}
          </div>
          <fieldset>
            <legend className="block text-sm font-medium text-muted mb-1">Season for each month</legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MONTH_NAMES.map((month, i) => (
                <label key={month} className="block text-xs text-muted">
                  {month}
                  <select
                    value={seasonMonths[i] ?? ""}
                    onChange={(e) =>
                      setSeasonMonths((prev) =>
                        prev.map((s, idx) => (idx === i ? ((e.target.value || null) as Season | null) : s))
                      )
                    }
                    className="mt-1 w-full rounded-md border border-strong bg-background px-2 py-2 text-sm text-strong focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="low">Low</option>
                    <option value="high">High</option>
                    <option value="">On request</option>
                  </select>
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {/* Reviews */}
      <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Reviews</h2>
          <p className="text-xs text-muted mt-1">
            Add this property&apos;s Featurable widget ID to display its Google reviews.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-muted mb-1">
            Featurable Widget ID
          </label>
          <input
            type="text"
            value={reviewsWidgetId}
            onChange={(e) => setReviewsWidgetId(e.target.value)}
            placeholder="e.g. 1234567890"
            className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          <p className="text-xs text-subtle mt-1">Leave blank to hide reviews for this property.</p>
        </div>
      </div>

      {/* Things to know */}
      <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Things to know</h2>
          <p className="text-xs text-muted mt-1">
            These three sections appear below the booking block and are editable per property.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted mb-1">Cancellation policy</label>
            <textarea
              value={thingsToKnow.cancellationPolicy}
              onChange={(e) =>
                setThingsToKnow((prev) => ({
                  ...prev,
                  cancellationPolicy: e.target.value,
                }))
              }
              rows={4}
              className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-muted mb-1">House rules</label>
            <textarea
              value={thingsToKnow.houseRules}
              onChange={(e) =>
                setThingsToKnow((prev) => ({
                  ...prev,
                  houseRules: e.target.value,
                }))
              }
              rows={4}
              className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-muted mb-1">Safety</label>
            <textarea
              value={thingsToKnow.safety}
              onChange={(e) =>
                setThingsToKnow((prev) => ({
                  ...prev,
                  safety: e.target.value,
                }))
              }
              rows={4}
              className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>
      </div>

      {/* Licence */}
      {!isGroup && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
          <div>
            <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">Licence and energy rating</h2>
            <p className="text-xs text-muted mt-1">
              Shown below &ldquo;Things to know&rdquo; on the property page. Leave blank to hide.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="licence-number" className="block text-sm font-medium text-muted mb-1">Short-term let licence number</label>
              <input
                id="licence-number"
                type="text"
                value={thingsToKnow.licenceNumber ?? ""}
                onChange={(e) => setThingsToKnow((prev) => ({ ...prev, licenceNumber: e.target.value }))}
                placeholder="As shown on the licence"
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label htmlFor="epc-rating" className="block text-sm font-medium text-muted mb-1">EPC rating</label>
              <input
                id="epc-rating"
                type="text"
                value={thingsToKnow.epcRating ?? ""}
                onChange={(e) => setThingsToKnow((prev) => ({ ...prev, epcRating: e.target.value }))}
                placeholder="e.g. C"
                className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>
      )}

      {/* iCal feeds */}
      {!isGroup && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted uppercase tracking-wide">
              iCal Feeds
            </h2>
            <button
              type="button"
              onClick={handleAddUrl}
              className="text-xs text-secondary hover:text-primary font-medium"
            >
              + Add feed
            </button>
          </div>
          <p className="text-xs text-muted">
            Paste the iCal (.ics) export URLs from Airbnb, Booking.com, or any other platform. 
            Blocked dates are refreshed every 15 minutes.
          </p>
          {icalUrls.length === 0 && (
            <p className="text-sm text-subtle italic">No iCal feeds configured.</p>
          )}
          {icalUrls.map((url, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => handleUrlChange(i, e.target.value)}
                placeholder="https://www.airbnb.co.uk/calendar/ical/..."
                className="flex-1 rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => handleRemoveUrl(i)}
                className="text-subtle hover:text-button text-sm px-2"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Save */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={isPending}
          className="bg-button text-text-muted text-sm font-medium px-5 py-2 rounded-md hover:bg-secondary disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isPending ? "Saving…" : "Save changes"}
        </button>
        {saved && <span className="text-sm text-text-strong">Saved ✓</span>}
      </div>
    </div>
  );
}
