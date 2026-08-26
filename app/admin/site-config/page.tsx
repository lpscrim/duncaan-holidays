import { getSiteConfig } from "@/lib/data";
import SiteConfigForm from "@/_components/Admin/SiteConfigForm";
import PasswordChangeForm from "@/_components/Admin/PasswordChangeForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function SiteConfigPage() {
  const config = await getSiteConfig();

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
        <h1 className="text-xl font-bold text-strong">Site Settings</h1>
      </div>

      <p className="text-sm text-muted">
        These settings control the site-wide content such as name, contact details, and SEO metadata.
      </p>

      <SiteConfigForm config={config} />
      <PasswordChangeForm />
    </div>
  );
}
