"use client";

import { useId } from "react";
import { savePost } from "@/app/admin/(panel)/blogs/actions";
import { BodyEditor } from "@/components/admin/editor/BodyEditor";
import { AddressField, EditorFrame, Part, SearchFields } from "@/components/admin/editor/EditorFrame";
import { TextArea, TextField } from "@/components/admin/editor/fields";
import { PictureField } from "@/components/admin/editor/PictureField";
import { PostPreview } from "@/components/admin/editor/PostPreview";
import { useEditor } from "@/components/admin/editor/useEditor";
import { inputClass } from "@/components/admin/styles";
import { checkPost } from "@/lib/admin/check-post";
import type { Post } from "@/lib/post-schema";
import { toSlug } from "@/lib/slug";

type Props = {
  id: string | null;
  version: string;
  post: Post;
  categories: string[];
  services: { slug: string; name: string; summary: string }[];
};

export function PostEditor({ id, version, post, categories, services }: Props) {
  const { publishedAt, updatedAt, ...initial } = post;
  const editor = useEditor({
    id,
    version,
    initial,
    base: "/admin/blogs",
    check: (form) => checkPost(form).issues,
    send: ({ form, ...input }) => savePost({ ...input, post: form }),
  });
  const { form, saved, change } = editor;
  const serviceId = useId();

  function changeTitle(title: string) {
    // The address follows the title until it is edited or the post is saved.
    const followsTitle = !id && form.slug === toSlug(form.title);
    change({ title, ...(followsTitle ? { slug: toSlug(title) } : {}) });
  }

  return (
    <EditorFrame
      editor={editor}
      title={form.title || (id ? "Untitled post" : "Add a post")}
      list={{ href: "/admin/blogs", label: "All posts" }}
      path={`/blogs/${saved.form.slug}`}
      preview={
        <PostPreview post={{ ...form, publishedAt }} service={services.find(({ slug }) => slug === form.service)} />
      }
    >
      <Part title="Basics">
        <TextField label="Title" path="title" value={form.title} onChange={changeTitle} />
        <TextArea
          label="Short summary"
          hint="One or two sentences. Shown on the blog page and in search results."
          path="excerpt"
          value={form.excerpt}
          onChange={(excerpt) => change({ excerpt })}
        />
        <PictureField
          label="Cover picture"
          hint="Optional. Wide pictures work best, at least 1200 pixels across."
          path="cover"
          value={form.cover}
          onChange={(cover, removedName) => change({ cover }, removedName)}
        />
      </Part>

      <section aria-labelledby="part-text">
        <h2 id="part-text" className="text-lg font-bold text-navy">
          Text
        </h2>
        <p className="mt-1 mb-4 text-sm text-gray-700">
          Use headings to split a long post. You can paste from Word or Google Docs, and drop pictures in.
        </p>
        <BodyEditor value={form.body} onChange={(body) => change({ body })} />
      </section>

      <Part title="Details">
        <TextField
          label="Category"
          hint="Choose one you have used before, or type a new one, such as GST."
          path="category"
          suggestions={categories}
          value={form.category}
          onChange={(category) => change({ category })}
        />
        <TextField label="Author" path="author" value={form.author} onChange={(author) => change({ author })} />
        <div>
          <label htmlFor={serviceId} className="mb-1.5 block text-sm font-semibold text-gray-800">
            Service to suggest
          </label>
          <select
            id={serviceId}
            value={form.service}
            onChange={(event) => change({ service: event.target.value })}
            aria-describedby={`${serviceId}-hint`}
            className={inputClass}
          >
            <option value="">None, show the contact form instead</option>
            {services.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
            {form.service && !services.some(({ slug }) => slug === form.service) ? (
              <option value={form.service}>{form.service} (not on the website now)</option>
            ) : null}
          </select>
          <p id={`${serviceId}-hint`} className="mt-1.5 text-sm text-gray-600">
            Readers see a box beside the post that leads to this service.
          </p>
        </div>
        <AddressField
          prefix="/blogs/"
          value={form.slug}
          current={publishedAt ? saved.form.slug : undefined}
          onChange={(slug) => change({ slug })}
        />
      </Part>

      <SearchFields
        about="Optional. Without these, Google sees the title and short summary."
        address={`/blogs/${form.slug}`}
        title={form.seoTitle}
        description={form.seoDescription}
        fallback={{ title: form.title || "Title", description: form.excerpt || "Short summary" }}
        onChange={change}
      />
    </EditorFrame>
  );
}
