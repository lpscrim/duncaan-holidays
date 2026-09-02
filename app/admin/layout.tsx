import { auth } from "@/auth";
import AdminHeader from "@/_components/Admin/AdminHeader";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") ?? "";

  // Login page must not be protected — it's still inside the admin layout scope
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const session = await auth();
  if (!session) redirect("/admin/login");

  return (
    <div className="admin-controls min-h-screen bg-surface-soft">
      <AdminHeader />
      <main id="main-content" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
