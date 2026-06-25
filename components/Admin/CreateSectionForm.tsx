"use client";

import { useState } from "react";
import { createSection } from "@/app/admin/sections/actions";

interface Props {
  properties: { slug: string; name: string }[];
}

export default function CreateSectionForm({ properties }: Props) {
  const [open, setOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<string>("general");
  const [name, setName] = useState("");
  const [customSlug, setCustomSlug] = useState("");

  const autoSlug =
    selectedProperty === "general"
      ? name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")
      : `${selectedProperty}-${name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}`;

  const slug = customSlug || autoSlug;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
      >
        + New Section
      </button>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm w-full max-w-lg">
      <h3 className="text-sm font-semibold text-gray-800 mb-3">Create New Section</h3>
      <form
        action={async (formData) => {
          formData.set("slug", slug);
          await createSection(formData);
          setOpen(false);
          setName("");
          setCustomSlug("");
          setSelectedProperty("general");
        }}
        className="space-y-3"
      >
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Property</label>
          <select
            value={selectedProperty}
            onChange={(e) => { setSelectedProperty(e.target.value); setCustomSlug(""); }}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="general">General (hero, about, etc.)</option>
            {properties.map((p) => (
              <option key={p.slug} value={p.slug}>{p.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Section Name</label>
          <input
            name="name"
            value={name}
            onChange={(e) => { setName(e.target.value); setCustomSlug(""); }}
            required
            placeholder="e.g. Master Bedroom"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">
            Slug <span className="text-gray-400 font-normal">(auto-generated, click to override)</span>
          </label>
          <input
            name="slug"
            value={customSlug || autoSlug}
            onChange={(e) => setCustomSlug(e.target.value)}
            required
            placeholder="e.g. cottage-bedroom-1"
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex gap-2 pt-1">
          <button
            type="submit"
            className="bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create & Edit
          </button>
          <button
            type="button"
            onClick={() => { setOpen(false); setName(""); setCustomSlug(""); }}
            className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
