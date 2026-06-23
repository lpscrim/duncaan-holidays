import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import PropertyEditor from "@/components/Admin/PropertyEditor";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PropertyAdminPage({ params }: Props) {
  const { slug } = await params;
  const property = await prisma.property.findUnique({ where: { slug } });
  if (!property) notFound();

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
        <Link href="/admin/properties" className="text-sm text-gray-500 hover:text-gray-700">
          ← Properties
        </Link>
        {parentName && (
          <>
            <span className="text-gray-300">/</span>
            <span className="text-sm text-gray-500">{parentName}</span>
          </>
        )}
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">{property.name}</h1>
      </div>

      <PropertyEditor property={property} />
    </div>
  );
}
