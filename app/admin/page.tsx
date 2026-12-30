import { prisma } from "@/lib/prisma";
import { HIDDEN_ADMIN_PROPERTY_SLUGS } from "@/lib/data";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const hiddenSectionFilter = {
    NOT: HIDDEN_ADMIN_PROPERTY_SLUGS.map((slug) => ({ slug: { startsWith: `${slug}-` } })),
  };

  const [sectionCount, imageCount] = await Promise.all([
    prisma.section.count({ where: hiddenSectionFilter }),
    prisma.image.count({ where: { section: hiddenSectionFilter } }),
  ]);

  const cardClass =
    "bg-accent rounded-lg border border-soft p-5 hover:border-strong hover:shadow-sm transition-all";

  const links = [
    { href: "/admin/sections", icon: "🖼️", title: "Sections", text: "Edit text and images for each property" },
    { href: "/admin/properties", icon: "🏡", title: "Properties", text: "Manage rates, minimum stay and iCal feeds" },
    { href: "/admin/site-config", icon: "🔑", title: "Change Password", text: "Update your admin password" },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-strong">Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Link href="/admin/sections" className={cardClass}>
          <p className="text-xs text-muted uppercase tracking-wide">Sections</p>
          <p className="text-2xl font-bold text-strong mt-1">{sectionCount}</p>
        </Link>
        <div className="bg-accent rounded-lg border border-soft p-5">
          <p className="text-xs text-muted uppercase tracking-wide">Images</p>
          <p className="text-2xl font-bold text-strong mt-1">{imageCount}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={`${cardClass} group`}>
            <div className="text-2xl mb-2">{link.icon}</div>
            <h3 className="font-semibold text-strong">{link.title}</h3>
            <p className="text-sm text-muted mt-1">{link.text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
