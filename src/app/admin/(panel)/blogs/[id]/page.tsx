import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { requireAccess } from "@/lib/admin/auth";
import { getEditablePost, listCategories } from "@/lib/admin/posts";
import { getServices } from "@/lib/services";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAccess("blogs");
  const editable = await getEditablePost((await params).id);
  if (!editable) notFound();
  const [categories, services] = await Promise.all([listCategories(), getServices()]);

  return (
    <PostEditor
      {...editable}
      categories={categories}
      services={services.map(({ slug, name, summary }) => ({ slug, name, summary }))}
    />
  );
}
