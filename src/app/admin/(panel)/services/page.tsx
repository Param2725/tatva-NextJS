import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { ServiceList } from "@/components/admin/ServiceList";
import { buttons } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { requireAdmin } from "@/lib/admin/auth";
import { listServices } from "@/lib/admin/services";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  await requireAdmin();

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">Services</h1>
        <AdminLink href="/admin/services/new" className={buttons.primary}>
          <Plus size={16} aria-hidden />
          Add Service
        </AdminLink>
      </div>
      <ServiceList services={await listServices()} />
    </>
  );
}
