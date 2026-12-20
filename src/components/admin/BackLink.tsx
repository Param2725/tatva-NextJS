import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { AdminLink } from "@/components/admin/UnsavedChanges";

/** Leads from one item back to its list. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <AdminLink
      href={href}
      className="mb-4 inline-flex items-center gap-1.5 rounded text-sm font-medium text-gray-700 hover:text-navy hover:underline"
    >
      <ArrowLeft size={16} aria-hidden />
      {children}
    </AdminLink>
  );
}
