import { getSectionAdmin, isHiddenAdminSlug } from "@/lib/data";
import SectionEditor from "@/_components/Admin/SectionEditor";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function SectionAdminPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (isHiddenAdminSlug(slug)) notFound();
  const section = await getSectionAdmin(slug);

  if (!section) notFound();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          className="text-sm text-muted hover:text-strong transition-colors"
        >
          ← Dashboard
        </Link>
        <span className="text-subtle">/</span>
        <h1 className="text-xl font-bold text-strong">{section.name}</h1>
      </div>

      <SectionEditor section={section} />
    </div>
  );
}
