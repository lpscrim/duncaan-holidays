import { getSiteConfig } from "@/lib/data";
import SiteConfigForm from "@/components/Admin/SiteConfigForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function SiteConfigPage() {
  const config = await getSiteConfig();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          ← Dashboard
        </Link>
        <span className="text-gray-300">/</span>
        <h1 className="text-xl font-bold text-gray-900">Site Settings</h1>
      </div>

      <p className="text-sm text-gray-600">
        These settings control the site-wide content such as name, contact details, and SEO metadata.
      </p>

      <SiteConfigForm config={config} />
    </div>
  );
}
