import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceEditor } from "@/components/admin/ServiceEditor";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableService } from "@/lib/admin/services";

export const metadata: Metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const editable = await getEditableService((await params).id);
  if (!editable) notFound();

  return <ServiceEditor {...editable} />;
}
