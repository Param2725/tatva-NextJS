import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { deleteService, reorderServices, setServiceStatus } from "@/app/admin/(panel)/services/actions";
import { ContentList } from "@/components/admin/ContentList";
import { buttons } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { requireAccess } from "@/lib/admin/auth";
import { listServices } from "@/lib/admin/services";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  await requireAccess("services");

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">Services</h1>
        <AdminLink href="/admin/services/new" className={buttons.primary}>
          <Plus size={16} aria-hidden />
          Add Service
        </AdminLink>
      </div>
      <ContentList
        items={await listServices()}
        noun="service"
        base="/admin/services"
        setStatus={setServiceStatus}
        remove={deleteService}
        reorder={reorderServices}
      />
    </>
  );
}
