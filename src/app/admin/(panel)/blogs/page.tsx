import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { deletePost, setPostStatus } from "@/app/admin/(panel)/blogs/actions";
import { ContentList } from "@/components/admin/ContentList";
import { buttons } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { requireAccess } from "@/lib/admin/auth";
import { listPosts } from "@/lib/admin/posts";

export const metadata: Metadata = { title: "Blogs" };

export default async function BlogsPage() {
  await requireAccess("blogs");

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">Blogs</h1>
        <AdminLink href="/admin/blogs/new" className={buttons.primary}>
          <Plus size={16} aria-hidden />
          Add Post
        </AdminLink>
      </div>
      <ContentList items={await listPosts()} noun="post" base="/admin/blogs" setStatus={setPostStatus} remove={deletePost} />
    </>
  );
}
