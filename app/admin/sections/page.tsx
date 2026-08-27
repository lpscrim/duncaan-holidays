import { getAllSectionsAdmin, getActiveProperties } from "@/lib/data";
import SectionCard from "@/_components/Admin/SectionCard";
import CreateSectionForm from "@/_components/Admin/CreateSectionForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

const HOMEPAGE_SUFFIXES = ["-hero", "-about", "-location", "-host"];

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

  const propertySections = properties.map((property: PropertyRow) => {
    const sections = allSections.filter((s: SectionAdminRow) => s.slug.startsWith(`${property.slug}-`));
    return {
      property,
      homepageSections: sections.filter((s: SectionAdminRow) =>
        HOMEPAGE_SUFFIXES.some((suffix) => s.slug.endsWith(suffix))
      ),
      roomSections: sections.filter(
        (s: SectionAdminRow) => !HOMEPAGE_SUFFIXES.some((suffix) => s.slug.endsWith(suffix))
      ),
    };
  });
  const uncategorised = allSections.filter(
    (s: SectionAdminRow) => !properties.some((p: PropertyRow) => s.slug.startsWith(`${p.slug}-`))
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

      {/* Per-property sections */}
      {propertySections.map(({ property, homepageSections, roomSections }) => (
        <div key={property.id}>
          <h2 className="text-lg font-semibold text-strong mb-4 pb-2 border-b border-soft">
            {property.name}
            <span className="ml-2 text-sm font-normal text-subtle">/{property.slug}-*</span>
          </h2>

          <h3 className="text-sm font-semibold text-muted mb-3">Homepage</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {homepageSections.map((section: SectionAdminRow) => (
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
            {homepageSections.length === 0 && (
              <p className="text-sm text-subtle italic col-span-3">No homepage sections yet.</p>
            )}
          </div>

          <h3 className="text-sm font-semibold text-muted mb-3">Rooms</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {roomSections.map((section: SectionAdminRow) => (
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
            {roomSections.length === 0 && (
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
