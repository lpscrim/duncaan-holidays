"use client";

import { useState, useTransition } from "react";
import { updateProperty } from "@/app/admin/properties/[slug]/actions";

interface Property {
  id: string;
  slug: string;
  name: string;
  type: string;
  isActive: boolean;
  icalUrls: string;
  nightlyRate: number;
  minNights: number;
}

export default function PropertyEditor({ property }: { property: Property }) {
  const [name, setName] = useState(property.name);
  const [isActive, setIsActive] = useState(property.isActive);
  const [icalUrls, setIcalUrls] = useState<string[]>(() => {
    try {
      const parsed = JSON.parse(property.icalUrls) as unknown;
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });
  const [nightlyRatePounds, setNightlyRatePounds] = useState(
    property.nightlyRate > 0 ? String(Math.round(property.nightlyRate / 100)) : ""
  );
  const [minNights, setMinNights] = useState(String(property.minNights));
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
        nightlyRate: nightlyRatePounds
          ? Math.round(parseFloat(nightlyRatePounds) * 100)
          : 0,
        minNights: parseInt(minNights) || 1,
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <div className="space-y-6">
      {/* Status */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Status</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-900">
              {isGroup ? "B&B section" : "Property"} is{" "}
              <span className={isActive ? "text-green-600" : "text-gray-400"}>
                {isActive ? "active" : "inactive"}
              </span>
            </p>
            {isGroup && (
              <p className="text-xs text-gray-500 mt-1">
                Toggling this off hides all rooms from guests.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsActive((v) => !v)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
              isActive ? "bg-green-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                isActive ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Name */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Details</h2>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Display Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">URL Slug</label>
          <input
            type="text"
            value={`/${property.slug}`}
            readOnly
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-400 cursor-not-allowed"
          />
          <p className="text-xs text-gray-400 mt-1">Slug cannot be changed after creation.</p>
        </div>
      </div>

      {/* Pricing (only for bookable properties/rooms, not groups) */}
      {!isGroup && (
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
          <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">Pricing</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nightly Rate (£)
              </label>
              <input
                type="number"
                min="0"
                step="1"
                value={nightlyRatePounds}
                onChange={(e) => setNightlyRatePounds(e.target.value)}
                placeholder="e.g. 150"
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <p className="text-xs text-gray-400 mt-1">Leave blank to use global default.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Nights
              </label>
              <input
                type="number"
                min="1"
                value={minNights}
                onChange={(e) => setMinNights(e.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* iCal feeds */}
      {!isGroup && (
        <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              iCal Feeds
            </h2>
            <button
              type="button"
              onClick={handleAddUrl}
              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
            >
              + Add feed
            </button>
          </div>
          <p className="text-xs text-gray-500">
            Paste the iCal (.ics) export URLs from Airbnb, Booking.com, or any other platform. 
            Blocked dates are refreshed every 15 minutes.
          </p>
          {icalUrls.length === 0 && (
            <p className="text-sm text-gray-400 italic">No iCal feeds configured.</p>
          )}
          {icalUrls.map((url, i) => (
            <div key={i} className="flex gap-2">
              <input
                type="url"
                value={url}
                onChange={(e) => handleUrlChange(i, e.target.value)}
                placeholder="https://www.airbnb.co.uk/calendar/ical/..."
                className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => handleRemoveUrl(i)}
                className="text-red-400 hover:text-red-600 text-sm px-2"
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
          className="bg-gray-900 text-white text-sm font-medium px-5 py-2 rounded-md hover:bg-gray-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isPending ? "Saving…" : "Save changes"}
        </button>
        {saved && <span className="text-sm text-green-600">Saved ✓</span>}
      </div>
    </div>
  );
}
