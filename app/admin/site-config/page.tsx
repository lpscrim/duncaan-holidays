import PasswordChangeForm from "@/_components/Admin/PasswordChangeForm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function ChangePasswordPage() {
  return (
    <div className="max-w-xl space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin"
          className="text-sm text-muted hover:text-strong transition-colors"
        >
          ← Dashboard
        </Link>
        <span className="text-subtle">/</span>
        <h1 className="text-xl font-bold text-strong">Change Password</h1>
      </div>

      <PasswordChangeForm />
    </div>
  );
}
