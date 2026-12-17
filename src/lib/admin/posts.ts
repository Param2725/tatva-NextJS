import "server-only";
import { isValidObjectId } from "mongoose";
import type { ContentRow } from "@/components/admin/ContentList";
import { connectDb } from "@/lib/db";
import { postDraftSchema, type Post } from "@/lib/post-schema";
import { PostModel } from "@/models/Post";

export type EditablePost = { id: string; version: string; post: Post };

/** Every post, the last one worked on first. */
export async function listPosts(): Promise<ContentRow[]> {
  await connectDb();
  const docs = await PostModel.find({}, "slug title status updatedAt").sort({ updatedAt: -1 }).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    name: doc.title,
    path: `/blogs/${doc.slug}`,
    status: doc.status,
    updatedAt: doc.updatedAt?.toISOString() ?? "",
  }));
}

export async function getEditablePost(id: string): Promise<EditablePost | null> {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const doc = await PostModel.findById(id).lean();
  if (!doc) return null;
  const post = postDraftSchema.parse(doc);
  return { id, version: post.updatedAt?.toISOString() ?? "", post };
}

/** Categories in use, offered while typing one. */
export async function listCategories(): Promise<string[]> {
  await connectDb();
  return (await PostModel.distinct("category")).filter(Boolean).sort();
}
