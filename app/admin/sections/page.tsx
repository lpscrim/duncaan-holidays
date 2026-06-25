import { getAllSectionsAdmin, getActiveProperties } from "@/lib/data";
import SectionCard from "@/components/Admin/SectionCard";
import CreateSectionForm from "@/components/Admin/CreateSectionForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

const GENERAL_SLUGS = ["hero", "about", "location", "reviews"];

export default async function AdminSectionsPage() {
  const [allSections, properties] = await Promise.all([
    getAllSectionsAdmin(),
    getActiveProperties(),
  ]);

  const generalSections = allSections.filter((s) => GENERAL_SLUGS.includes(s.slug));
  const propertySections = properties.map((property) => ({
    property,
    sections: allSections.filter((s) => s.slug.startsWith(`${property.slug}-`)),
  }));
  const uncategorised = allSections.filter(
    (s) =>
      !GENERAL_SLUGS.includes(s.slug) &&
      !properties.some((p) => s.slug.startsWith(`${p.slug}-`))
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin" className="text-sm text-gray-500 hover:text-gray-700">← Dashboard</Link>
          <h1 className="text-2xl font-bold text-gray-900 mt-1">Sections</h1>
        </div>
        <CreateSectionForm properties={properties.map((p) => ({ slug: p.slug, name: p.name }))} />
      </div>

      {/* General sections */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
          General
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {generalSections.map((section) => (
            <SectionCard
              key={section.id}
              section={{ ...section, images: section.images.map((img) => ({ publicId: img.publicId, alt: img.alt })) }}
            />
          ))}
          {generalSections.length === 0 && (
            <p className="text-sm text-gray-400 italic col-span-3">No general sections yet.</p>
          )}
        </div>
      </div>

      {/* Per-property sections */}
      {propertySections.map(({ property, sections }) => (
        <div key={property.id}>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
            {property.name}
            <span className="ml-2 text-sm font-normal text-gray-400">/{property.slug}-*</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map((section) => (
              <SectionCard
                key={section.id}
                section={{ ...section, images: section.images.map((img) => ({ publicId: img.publicId, alt: img.alt })) }}
              />
            ))}
            {sections.length === 0 && (
              <p className="text-sm text-gray-400 italic">
                No sections yet. Create one with slug <code className="bg-gray-100 px-1 rounded text-xs">{property.slug}-bedroom-1</code>, <code className="bg-gray-100 px-1 rounded text-xs">{property.slug}-kitchen</code>, etc.
              </p>
            )}
          </div>
        </div>
      ))}

      {/* Uncategorised */}
      {uncategorised.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
            Other
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {uncategorised.map((section) => (
              <SectionCard
                key={section.id}
                section={{ ...section, images: section.images.map((img) => ({ publicId: img.publicId, alt: img.alt })) }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
