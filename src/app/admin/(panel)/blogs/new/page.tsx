import type { Metadata } from "next";
import { PostEditor } from "@/components/admin/PostEditor";
import { requireAccess } from "@/lib/admin/auth";
import { listCategories } from "@/lib/admin/posts";
import { emptyBody } from "@/lib/post-body";
import type { Post } from "@/lib/post-schema";
import { getServices } from "@/lib/services";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Add post" };

const blank: Post = {
  slug: "",
  title: "",
  excerpt: "",
  category: "",
  author: site.name,
  cover: null,
  body: emptyBody,
  service: "",
  status: "draft",
  seoTitle: "",
  seoDescription: "",
};

export default async function NewPostPage() {
  await requireAccess("blogs");
  const [categories, services] = await Promise.all([listCategories(), getServices()]);

  return (
    <PostEditor
      id={null}
      version=""
      post={blank}
      categories={categories}
      services={services.map(({ slug, name, summary }) => ({ slug, name, summary }))}
    />
  );
}
