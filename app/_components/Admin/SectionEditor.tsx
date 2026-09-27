"use client";

import { useState, useTransition } from "react";
import {
  updateSectionText,
  toggleSectionVisibility,
} from "@/app/admin/sections/[slug]/actions";
import ImageUploader from "./ImageUploader";
import ImageGrid from "./ImageGrid";
import RichTextEditor from "./RichTextEditor";
import { getDefaultFeatureGroupsForSection } from "@/lib/defaultFeatureGroups";

const DESCRIPTION_HINT = "Use the toolbar to format text, add lists, and create paragraphs visually.";

interface SectionEditorProps {
  section: {
    id: string;
    slug: string;
    name: string;
    title: string;
    subtitle: string;
    description: string;
    metadata: string;
    isVisible: boolean;
    images: {
      id: string;
      publicId: string;
      url: string;
      alt: string;
      width: number;
      height: number;
      order: number;
      resourceType: string;
    }[];
  };
}

export default function SectionEditor({ section }: SectionEditorProps) {
  const [title, setTitle] = useState(section.title);
  const [subtitle, setSubtitle] = useState(section.subtitle);
  const [description, setDescription] = useState(section.description);
  const [saved, setSaved] = useState(false);
  const [isVisible, setIsVisible] = useState(section.isVisible);
  const [isPending, startTransition] = useTransition();
  const [isTogglingVisibility, setIsTogglingVisibility] = useState(false);

  const initialStats: { label: string; value: string }[] = (() => {
    try {
      return JSON.parse(section.metadata ?? "{}").stats ?? [];
    } catch {
      return [];
    }
  })();
  const [stats, setStats] = useState(initialStats);
  const initialFeatures: { label: string }[] = (() => {
    try {
      return JSON.parse(section.metadata ?? "{}").features ?? [];
    } catch {
      return [];
    }
  })();
  const [features, setFeatures] = useState(initialFeatures);
  const initialFeatureGroups: { title: string; items: string[] }[] = (() => {
    try {
      const parsed = JSON.parse(section.metadata ?? "{}");
      if (Array.isArray(parsed.featureGroups) && parsed.featureGroups.length > 0) {
        return parsed.featureGroups;
      }
      if (section.slug === "about" || section.slug.endsWith("-about")) {
        return getDefaultFeatureGroupsForSection(section.slug);
      }
      return [];
    } catch {
      return [];
    }
  })();
  const [featureGroups, setFeatureGroups] = useState(initialFeatureGroups);
  const initialFacts: string[] = (() => {
    try {
      return JSON.parse(section.metadata ?? "{}").facts ?? [];
    } catch {
      return [];
    }
  })();
  const [facts, setFacts] = useState(initialFacts);
  const handleToggleVisibility = async () => {
    setIsTogglingVisibility(true);
    const next = !isVisible;
    await toggleSectionVisibility(section.slug, next);
    setIsVisible(next);
    setIsTogglingVisibility(false);
  };

  const handleSave = () => {
    startTransition(async () => {
      const metadata =
        section.slug === "about" || section.slug.endsWith("-about") || section.slug === "host" || section.slug.endsWith("-host")
          ? JSON.stringify({
              ...JSON.parse(section.metadata || "{}"),
              ...(section.slug === "about" || section.slug.endsWith("-about")
                ? { stats, features, featureGroups }
                : {}),
              ...(section.slug === "host" || section.slug.endsWith("-host")
                ? { facts }
                : {}),
            })
          : undefined;
      await updateSectionText(section.slug, {
        title,
        subtitle,
        description,
        ...(metadata !== undefined && { metadata }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    });
  };

  return (
    <div className="space-y-8">
      {/* Text Content */}
      <div className="bg-accent rounded-lg shadow p-4 border border-soft flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-strong">
            Section visibility
          </p>
          <p className="text-xs text-muted mt-0.5">
            {isVisible
              ? "Visible to guests on the public site"
              : "Hidden from the public site"}
          </p>
        </div>
        <button
          role="switch"
          onClick={handleToggleVisibility}
          disabled={isTogglingVisibility}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors disabled:opacity-60 cursor-pointer ${
            isVisible ? "bg-secondary" : "bg-surface-muted"
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-accent shadow transition-transform ${
              isVisible ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <div className="bg-accent rounded-lg shadow p-6 border border-soft">
        <h2 className="text-lg font-semibold text-strong mb-4">
          Text Content
        </h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Section title..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              Subtitle
            </label>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Subtitle or tagline..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-muted mb-1">
              Description
            </label>
            <RichTextEditor
              value={description}
              onChange={setDescription}
              placeholder="Section description..."
            />
            <p className="mt-1 text-[11px] text-subtle">{DESCRIPTION_HINT}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={isPending}
              className="bg-secondary text-accent text-sm font-medium px-4 py-2 rounded-md hover:bg-primary disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isPending ? "Saving..." : "Save Text"}
            </button>
            {saved && (
              <span className="text-primary text-sm font-medium">
                ✓ Saved
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Stats table — about section only */}
      {(section.slug === "about" || section.slug.endsWith("-about")) && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-strong">Info Table</h2>
            <button
              onClick={() =>
                setStats((prev) => [...prev, { label: "", value: "" }])
              }
              className="text-sm text-secondary hover:text-primary font-medium cursor-pointer"
            >
              + Add row
            </button>
          </div>
          <div className="space-y-2">
            {stats.map((stat, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={stat.label}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((s, j) =>
                        j === i ? { ...s, label: e.target.value } : s,
                      ),
                    )
                  }
                  placeholder="Label (e.g. Bedrooms)"
                  className="flex-1 rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <input
                  type="text"
                  value={stat.value}
                  onChange={(e) =>
                    setStats((prev) =>
                      prev.map((s, j) =>
                        j === i ? { ...s, value: e.target.value } : s,
                      ),
                    )
                  }
                  placeholder="Value (e.g. 3)"
                  className="flex-1 rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={() =>
                    setStats((prev) => prev.filter((_, j) => j !== i))
                  }
                  className="text-subtle hover:text-button transition-colors text-lg leading-none cursor-pointer"
                  title="Remove row"
                >
                  ✕
                </button>
              </div>
            ))}
            {stats.length === 0 && (
              <p className="text-sm text-subtle italic">
                No rows yet. Click &ldquo;+ Add row&rdquo; to add one.
              </p>
            )}
          </div>
          <p className="text-xs text-subtle mt-3">
            Saved along with the text content above.
          </p>
        </div>
      )}

      {/* Features list — about section only */}
      {(section.slug === "about" || section.slug.endsWith("-about")) && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-strong">
              Features &amp; Amenities
            </h2>
            <button
              onClick={() =>
                setFeatureGroups((prev) => [...prev, { title: "", items: [""] }])
              }
              className="text-sm text-secondary hover:text-primary font-medium cursor-pointer"
            >
              + Add group
            </button>
          </div>

          <div className="space-y-4">
            {featureGroups.map((group, groupIndex) => (
              <div key={groupIndex} className="rounded-md border border-strong bg-background p-3">
                <div className="mb-3 flex items-center gap-2">
                  <input
                    type="text"
                    value={group.title}
                    onChange={(e) =>
                      setFeatureGroups((prev) =>
                        prev.map((g, i) =>
                          i === groupIndex ? { ...g, title: e.target.value } : g,
                        ),
                      )
                    }
                    placeholder="Group title e.g. Bathroom"
                    className="flex-1 rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() =>
                      setFeatureGroups((prev) => prev.filter((_, i) => i !== groupIndex))
                    }
                    className="text-subtle hover:text-button transition-colors text-lg leading-none cursor-pointer"
                    title="Remove group"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-2">
                  {group.items.map((item, itemIndex) => (
                    <div key={`${groupIndex}-${itemIndex}`} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={item}
                        onChange={(e) =>
                          setFeatureGroups((prev) =>
                            prev.map((g, i) =>
                              i === groupIndex
                                ? {
                                    ...g,
                                    items: g.items.map((x, j) =>
                                      j === itemIndex ? e.target.value : x,
                                    ),
                                  }
                                : g,
                            ),
                          )
                        }
                        placeholder="e.g. Hairdryer"
                        className="flex-1 rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                      <button
                        onClick={() =>
                          setFeatureGroups((prev) =>
                            prev.map((g, i) =>
                              i === groupIndex
                                ? {
                                    ...g,
                                    items: g.items.filter((_, j) => j !== itemIndex),
                                  }
                                : g,
                            ),
                          )
                        }
                        className="text-subtle hover:text-button transition-colors text-lg leading-none cursor-pointer"
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() =>
                      setFeatureGroups((prev) =>
                        prev.map((g, i) =>
                          i === groupIndex ? { ...g, items: [...g.items, ""] } : g,
                        ),
                      )
                    }
                    className="text-sm text-secondary hover:text-primary font-medium cursor-pointer"
                  >
                    + Add item
                  </button>
                </div>
              </div>
            ))}

            {featureGroups.length === 0 && (
              <p className="text-sm text-subtle italic">
                No grouped features yet. Click &ldquo;+ Add group&rdquo; to create one.
              </p>
            )}
          </div>

          <div className="mt-6 border-t border-strong pt-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-strong">Simple features fallback</h3>
              <button
                onClick={() => setFeatures((prev) => [...prev, { label: "" }])}
                className="text-sm text-secondary hover:text-primary font-medium cursor-pointer"
              >
                + Add feature
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {features.map((f, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={f.label}
                    onChange={(e) =>
                      setFeatures((prev) =>
                        prev.map((x, j) =>
                          j === i ? { label: e.target.value } : x,
                        ),
                      )
                    }
                    placeholder="e.g. Free WiFi"
                    className="flex-1 rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button
                    onClick={() =>
                      setFeatures((prev) => prev.filter((_, j) => j !== i))
                    }
                    className="text-subtle hover:text-button transition-colors text-lg leading-none cursor-pointer"
                    title="Remove"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {features.length === 0 && (
                <p className="text-sm text-subtle italic col-span-2">
                  No simple features yet. This is only used if you leave grouped features empty.
                </p>
              )}
            </div>
          </div>

          <p className="text-xs text-subtle mt-3">
            Grouped features are used by the public feature accordion. The flat list remains as a fallback.
          </p>
        </div>
      )}

      {/* Host facts list — host section only */}
      {(section.slug === "host" || section.slug.endsWith("-host")) && (
        <div className="bg-accent rounded-lg shadow p-6 border border-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-strong">
              Host facts
            </h2>
            <button
              onClick={() => setFacts((prev) => [...prev, ""])}
              className="text-sm text-secondary hover:text-primary font-medium cursor-pointer"
            >
              + Add fact
            </button>
          </div>
          <div className="space-y-2">
            {facts.map((fact, i) => (
              <div key={i} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={fact}
                  onChange={(e) =>
                    setFacts((prev) =>
                      prev.map((value, index) =>
                        index === i ? e.target.value : value,
                      ),
                    )
                  }
                  placeholder="e.g. Lives in Sconser, Isle of Skye"
                  className="flex-1 rounded-md border border-strong bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  onClick={() => setFacts((prev) => prev.filter((_, index) => index !== i))}
                  className="text-subtle hover:text-button transition-colors text-lg leading-none cursor-pointer"
                  title="Remove"
                >
                  ✕
                </button>
              </div>
            ))}
            {facts.length === 0 && (
              <p className="text-sm text-subtle italic">
                No host facts yet. Click &ldquo;+ Add fact&rdquo; to add one.
              </p>
            )}
          </div>
          <p className="text-xs text-subtle mt-3">
            These appear in the host section on the public page.
          </p>
        </div>
      )}

      {/* Images */}
      <div className="bg-accent rounded-lg shadow p-6 border border-soft">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-strong">
            {section.slug === "hero" ? "Media" : "Images"}
          </h2>
          <ImageUploader
            sectionSlug={section.slug}
            allowVideo={section.slug === "hero"}
          />
        </div>
        <p className="text-xs text-muted mb-4">
          {section.slug === "hero"
            ? "Upload an image or video. Videos autoplay silently as the hero background. The first item is used as the hero."
            : "Images are automatically compressed and served in the optimal format. The first image is used as the section cover."}
        </p>
        <ImageGrid sectionSlug={section.slug} initialImages={section.images} />
      </div>
    </div>
  );
}
