import { AdminNav } from "@/components/admin/AdminNav";
import { UnsavedChangesProvider } from "@/components/admin/UnsavedChanges";
import { requireAdmin } from "@/lib/admin/auth";

/** Pages also call requireAdmin, because a layout does not run again on every visit. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const username = await requireAdmin();

  return (
    <UnsavedChangesProvider>
      <div className="min-h-dvh bg-gray-50 lg:pl-60">
        <AdminNav username={username} />
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-9">{children}</main>
      </div>
    </UnsavedChangesProvider>
  );
}
