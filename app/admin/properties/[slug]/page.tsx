import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isHiddenAdminSlug } from "@/lib/data";
import { parseSeasonPricing, seasonPricingKey } from "@/lib/seasonPricing";
import Link from "next/link";
import PropertyEditor from "@/_components/Admin/PropertyEditor";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PropertyAdminPage({ params }: Props) {
  const { slug } = await params;
  if (isHiddenAdminSlug(slug)) notFound();
  const property = await prisma.property.findUnique({ where: { slug } });
  if (!property) notFound();

  const seasonConfig = await prisma.siteConfig.findUnique({ where: { key: seasonPricingKey(slug) } });

  let parentName: string | undefined;
  if (property.parentId) {
    const parent = await prisma.property.findUnique({
      where: { id: property.parentId },
      select: { name: true, slug: true },
    });
    parentName = parent?.name;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/properties" className="text-sm text-muted hover:text-strong">
          ← Properties
        </Link>
        {parentName && (
          <>
            <span className="text-subtle">/</span>
            <span className="text-sm text-muted">{parentName}</span>
          </>
        )}
        <span className="text-subtle">/</span>
        <h1 className="text-xl font-bold text-strong">{property.name}</h1>
      </div>

      <PropertyEditor
        property={property}
        initialSeasonPricing={parseSeasonPricing(seasonConfig?.value)}
      />
    </div>
  );
}
