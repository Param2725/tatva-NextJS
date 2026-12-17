import { AdminNav } from "@/components/admin/AdminNav";
import { UnsavedChangesProvider } from "@/components/admin/UnsavedChanges";
import { requireAdmin } from "@/lib/admin/auth";

/** Pages also call requireAdmin, because a layout does not run again on every visit. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const username = await requireAdmin();

  return (
    <UnsavedChangesProvider>
      <a
        href="#main"
        className="sr-only z-60 bg-orange px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="min-h-dvh bg-gray-50 lg:pl-60">
        <AdminNav username={username} />
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-6 outline-none sm:px-6 lg:px-10 lg:py-9">{children}</main>
      </div>
    </UnsavedChangesProvider>
  );
}
