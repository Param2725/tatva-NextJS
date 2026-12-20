"use server";

import { after } from "next/server";
import {
  asAdmin,
  fail,
  isId,
  movePage,
  refreshSite,
  type ActionResult,
  type SaveResult,
} from "@/lib/admin/action";
import { checkPost } from "@/lib/admin/check-post";
import { takenAddress } from "@/lib/admin/issues";
import { removeUnusedPictures } from "@/lib/media";
import { postSchema, type PostStatus } from "@/lib/post-schema";
import { toSlug } from "@/lib/slug";
import { PostModel } from "@/models/Post";
import { RedirectModel } from "@/models/Redirect";

const postPath = (slug: string) => `/blogs/${slug}`;
/** Parts of the blog's own addresses. */
const reservedSlugs = ["page", "category"];

/** Uses the spelling of an existing category, so "gst" and "GST" do not become two. */
async function matchCategory(name: string) {
  const categories = await PostModel.distinct("category");
  return categories.find((other) => toSlug(other) === toSlug(name)) ?? name;
}

type SaveInput = { id: string | null; version: string | null; post: unknown };

/** Saves a post. Pass `version: null` to save over someone else's changes. */
export async function savePost({ id, version, post: input }: SaveInput): Promise<SaveResult> {
  return asAdmin<SaveResult>("blogs", async () => {
    if (id !== null && !isId(id)) return fail("This post does not exist.");

    const checked = checkPost(input);
    if (!checked.post) return fail("Some details need attention.", { issues: checked.issues });
    // The dates are set here, not in the editor.
    const { publishedAt, updatedAt, ...fields } = checked.post;
    const post = { ...fields, category: fields.category && (await matchCategory(fields.category)) };

    const isTaken = await PostModel.exists({ slug: post.slug, ...(id ? { _id: { $ne: id } } : {}) });
    if (isTaken || reservedSlugs.includes(post.slug)) return fail("Some details need attention.", { issues: takenAddress });

    const before = id ? await PostModel.findById(id, "slug publishedAt updatedAt").lean() : null;
    if (id && !before) return fail("This post has been deleted.");
    if (before && version !== null && before.updatedAt?.toISOString() !== version) {
      return fail("Someone else, or another tab, saved this post after you opened it.", { isConflict: true });
    }

    const firstPublished = post.status === "published" && !before?.publishedAt ? { publishedAt: new Date() } : {};
    const saved = id
      ? await PostModel.findByIdAndUpdate(id, { $set: { ...post, ...firstPublished } }, { returnDocument: "after" }).lean()
      : await PostModel.create({ ...post, ...firstPublished });
    if (!saved) return fail("This post has been deleted.");

    // Nobody can have the old address of a post that was never public.
    if (before?.publishedAt && before.slug !== post.slug) await movePage(postPath(before.slug), postPath(post.slug));
    refreshSite();
    return { ok: true, id: String(saved._id), version: saved.updatedAt?.toISOString() ?? "" };
  });
}

/** Publishes, unpublishes, archives or restores a post. */
export async function setPostStatus(id: string, status: PostStatus): Promise<ActionResult> {
  return asAdmin<ActionResult>("blogs", async () => {
    if (!isId(id) || !["draft", "published", "archived"].includes(status)) return fail("This post does not exist.");
    const doc = await PostModel.findById(id).lean();
    if (!doc) return fail("This post has been deleted.");
    if (status === "published" && !postSchema.safeParse(doc).success) {
      return fail(`“${doc.title}” has missing details. Open it and press Publish to see what to fill in.`);
    }
    const isFirst = status === "published" && !doc.publishedAt;
    await PostModel.updateOne({ _id: id }, { $set: { status, ...(isFirst ? { publishedAt: new Date() } : {}) } });
    refreshSite();
    return { ok: true };
  });
}

/** Deletes an archived post for good. The title must be typed to confirm. */
export async function deletePost(id: string, typedName: string): Promise<ActionResult> {
  return asAdmin<ActionResult>("blogs", async () => {
    const doc = isId(id) ? await PostModel.findById(id, "slug title status").lean() : null;
    if (!doc) return fail("This post has already been deleted.");
    if (doc.status !== "archived") return fail("Move this post to the archive first.");
    if (String(typedName).trim() !== doc.title) return fail("The title does not match.");
    await PostModel.deleteOne({ _id: id, status: "archived" });
    await RedirectModel.deleteMany({ to: postPath(doc.slug) });
    refreshSite();
    after(() => removeUnusedPictures().catch((error) => console.error("Removing unused pictures failed:", error)));
    return { ok: true };
  });
}
