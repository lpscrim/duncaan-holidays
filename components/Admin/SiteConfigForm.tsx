"use client";

import { useState, useTransition } from "react";
import { updateSiteConfig } from "@/app/admin/site-config/actions";

interface SiteConfigFormProps {
  config: Record<string, string>;
}

type FieldDef = {
  key: string;
  label: string;
  placeholder: string;
  type?: string;
  multiline?: boolean;
};

const GENERAL_FIELDS: FieldDef[] = [
  { key: "site_name", label: "Site Name", placeholder: "Your Property Name" },
  { key: "site_tagline", label: "Tagline / Location", placeholder: "e.g. Isle of Skye, Scotland" },
  { key: "contact_email", label: "Contact Email", placeholder: "hello@example.com", type: "email" },
  { key: "contact_phone", label: "Contact Phone", placeholder: "+44 7000 000000" },
  { key: "booking_url", label: "Booking URL", placeholder: "https://airbnb.com/...", type: "url" },
  { key: "booking_platform", label: "Booking Platform Name", placeholder: "Airbnb" },
  { key: "booking_description", label: "Booking Description", placeholder: "Contact us to check availability...", multiline: true },
  { key: "meta_description", label: "Meta Description", placeholder: "A short description for search engines...", multiline: true },
];

const PRICING_KEYS = ["nightly_rate"];
const ALL_KEYS = [...GENERAL_FIELDS.map((f) => f.key), ...PRICING_KEYS];
const DEFAULTS: Record<string, string> = {};

export default function SiteConfigForm({ config }: SiteConfigFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      ALL_KEYS.map((key) => [key, config[key] ?? DEFAULTS[key] ?? ""])
    )
  );
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const set = (key: string, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSave = () => {
    startTransition(async () => {
      await updateSiteConfig(values);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <div className="space-y-6">
      {/* General settings */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-5">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">General</h2>
        {GENERAL_FIELDS.map(({ key, label, placeholder, type, multiline }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
            {multiline ? (
              <textarea
                value={values[key] ?? ""}
                onChange={(e) => set(key, e.target.value)}
                rows={3}
                placeholder={placeholder}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              <input
                type={type ?? "text"}
                value={values[key] ?? ""}
                onChange={(e) => set(key, e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            )}
          </div>
        ))}
      </div>

      {/* Global default pricing fallback */}
      <div className="bg-white rounded-lg shadow p-6 border border-gray-200 space-y-4">
        <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
          Global Default Rate
        </h2>
        <p className="text-xs text-gray-500">
          Used as a fallback when a property has no nightly rate set. Set each property&apos;s own
          rate in the <strong>Properties</strong> section.
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nightly Rate (£)</label>
          <input
            type="number"
            min="0"
            step="1"
            value={values.nightly_rate ?? ""}
            onChange={(e) => set("nightly_rate", e.target.value)}
            placeholder="100"
            className="w-40 rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Save */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleSave}
          disabled={isPending}
          className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
        >
          {isPending ? "Saving..." : "Save Settings"}
        </button>
        {saved && (
          <span className="text-green-600 text-sm font-medium">✓ Saved</span>
        )}
      </div>
    </div>
  );
}
