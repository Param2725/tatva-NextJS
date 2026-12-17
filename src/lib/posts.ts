import "server-only";
import { cache } from "react";
import { connectDb } from "@/lib/db";
import { postSchema, postSummarySchema, type Post, type PostSummary } from "@/lib/post-schema";
import { toSlug } from "@/lib/slug";
import { PostModel } from "@/models/Post";

/** How many posts one page of the blog shows. */
export const postsPerPage = 9;

/** Without a database, development and builds have no posts to show. */
const hasDatabase = () => Boolean(process.env.MONGODB_URI);

/** Published posts without their text, newest first. */
export const getPosts = cache(async (): Promise<PostSummary[]> => {
  if (!hasDatabase()) return [];
  await connectDb();
  const docs = await PostModel.find({ status: "published" }, { body: 0 }).sort({ publishedAt: -1, _id: -1 }).lean();
  return docs.flatMap((doc) => {
    const post = postSummarySchema.safeParse(doc);
    if (post.success) return post.data;
    // Leave out the faulty one, so it cannot take the rest of the blog down.
    console.error(`Post "${doc.slug}" is not shown because it is incomplete:`, post.error.issues);
    return [];
  });
});

export const getPost = cache(async (slug: string): Promise<Post | undefined> => {
  if (!hasDatabase()) return undefined;
  await connectDb();
  const doc = await PostModel.findOne({ slug, status: "published" }).lean();
  if (!doc) return undefined;
  const post = postSchema.safeParse(doc);
  if (!post.success) console.error(`Post "${slug}" is not shown because it is incomplete:`, post.error.issues);
  return post.data;
});

export type Category = { slug: string; name: string; posts: PostSummary[] };

/** Every category that has a published post, by name. */
export async function getCategories(): Promise<Category[]> {
  const categories = new Map<string, Category>();
  for (const post of await getPosts()) {
    const slug = toSlug(post.category);
    const category = categories.get(slug) ?? { slug, name: post.category, posts: [] };
    category.posts.push(post);
    categories.set(slug, category);
  }
  return [...categories.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Up to three others to read next: the same category first, then the newest. */
export async function getRelatedPosts(post: PostSummary) {
  const others = (await getPosts()).filter(({ slug }) => slug !== post.slug);
  const isSame = (other: PostSummary) => toSlug(other.category) === toSlug(post.category);
  return [...others.filter(isSame), ...others.filter((other) => !isSame(other))].slice(0, 3);
}
