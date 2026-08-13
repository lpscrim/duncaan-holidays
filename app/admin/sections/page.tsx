import { getAllSectionsAdmin, getActiveProperties } from "@/lib/data";
import SectionCard from "@/_components/Admin/SectionCard";
import CreateSectionForm from "@/_components/Admin/CreateSectionForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

const GENERAL_SLUGS = ["hero", "about", "location", "reviews"];

type SectionAdminRow = Awaited<ReturnType<typeof getAllSectionsAdmin>>[number];
type PropertyRow = Awaited<ReturnType<typeof getActiveProperties>>[number];
type SectionImage = {
  publicId: string;
  alt: string;
};

export default async function AdminSectionsPage() {
  const [allSections, properties]: [SectionAdminRow[], PropertyRow[]] = await Promise.all([
    getAllSectionsAdmin(),
    getActiveProperties(),
  ]);

  const generalSections = allSections.filter((s: SectionAdminRow) => GENERAL_SLUGS.includes(s.slug));
  const propertySections = properties.map((property: PropertyRow) => ({
    property,
    sections: allSections.filter((s: SectionAdminRow) => s.slug.startsWith(`${property.slug}-`)),
  }));
  const uncategorised = allSections.filter(
    (s: SectionAdminRow) =>
      !GENERAL_SLUGS.includes(s.slug) &&
      !properties.some((p: PropertyRow) => s.slug.startsWith(`${p.slug}-`))
  );

  return (
    <div className="space-y-10">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/admin" className="text-sm text-muted hover:text-strong">← Dashboard</Link>
          <h1 className="text-2xl font-bold text-strong mt-1">Sections</h1>
        </div>
        <CreateSectionForm properties={properties.map((p) => ({ slug: p.slug, name: p.name }))} />
      </div>

      {/* General sections */}
      <div>
        <h2 className="text-lg font-semibold text-strong mb-4 pb-2 border-b border-soft">
          General
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {generalSections.map((section: SectionAdminRow) => (
            <SectionCard
              key={section.id}
              section={{
                ...section,
                images: section.images.map((img: SectionAdminRow["images"][number]): SectionImage => ({
                  publicId: img.publicId,
                  alt: img.alt,
                })),
              }}
            />
          ))}
          {generalSections.length === 0 && (
            <p className="text-sm text-subtle italic col-span-3">No general sections yet.</p>
          )}
        </div>
      </div>

      {/* Per-property sections */}
      {propertySections.map(({ property, sections }) => (
        <div key={property.id}>
          <h2 className="text-lg font-semibold text-strong mb-4 pb-2 border-b border-soft">
            {property.name}
            <span className="ml-2 text-sm font-normal text-subtle">/{property.slug}-*</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map((section: SectionAdminRow) => (
              <SectionCard
                key={section.id}
                section={{
                  ...section,
                  images: section.images.map((img: SectionAdminRow["images"][number]): SectionImage => ({
                    publicId: img.publicId,
                    alt: img.alt,
                  })),
                }}
              />
            ))}
            {sections.length === 0 && (
              <p className="text-sm text-subtle italic">
                No sections yet. Create one with slug <code className="bg-surface-muted px-1 rounded text-xs">{property.slug}-bedroom-1</code>, <code className="bg-surface-muted px-1 rounded text-xs">{property.slug}-kitchen</code>, etc.
              </p>
            )}
          </div>
        </div>
      ))}

      {/* Uncategorised */}
      {uncategorised.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-strong mb-4 pb-2 border-b border-soft">
            Other
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {uncategorised.map((section: SectionAdminRow) => (
              <SectionCard
                key={section.id}
                section={{
                  ...section,
                  images: section.images.map((img: SectionAdminRow["images"][number]): SectionImage => ({
                    publicId: img.publicId,
                    alt: img.alt,
                  })),
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
