import { z } from "zod";
import { bodySchema, picturesIn, pictureSchema, plainText } from "@/lib/post-body";
import { slugSchema } from "@/lib/slug";

/** The shape of a blog post. The database and the admin editor both validate against this. */

const text = z.string().trim();

/** A draft may have gaps. A published post may not. */
function buildSchema(isDraft: boolean) {
  const required = isDraft ? text : text.min(1, "Fill this in");

  return z.object({
    slug: slugSchema,
    title: text.min(1, "Fill this in"),
    /** Shown on the blog page, under the title and in search results. */
    excerpt: required,
    category: required.refine((name) => !name || /[a-z0-9]/i.test(name), "Use letters or numbers"),
    author: required,
    cover: pictureSchema
      .extend({ alt: isDraft ? text : text.min(1, "Describe the picture") })
      .nullish()
      .transform((cover) => cover ?? null),
    body: bodySchema.superRefine((body, context) => {
      if (isDraft) return;
      const pictures = picturesIn(body);
      const unnamed = pictures.filter((picture) => !picture.alt).length;
      if (!plainText(body).trim()) context.addIssue({ code: "custom", message: "Write the post" });
      if (unnamed) {
        const message = unnamed === 1 ? "One picture in the text needs a description" : `${unnamed} pictures in the text need a description`;
        context.addIssue({ code: "custom", message });
      }
    }),
    /** Address of the service that the post leads to. */
    service: text.default(""),
    status: z.enum(["draft", "published", "archived"]).default("draft"),
    seoTitle: text.default(""),
    seoDescription: text.default(""),
    /** Set when the post is first published. */
    publishedAt: z.date().optional(),
    updatedAt: z.date().optional(),
  });
}

/** Everything a published post needs. */
export const postSchema = buildSchema(false);
/** Same shape, but only the title and address are required. */
export const postDraftSchema = buildSchema(true);
/** Without the text, for lists of posts. */
export const postSummarySchema = postSchema.omit({ body: true });

export type Post = z.infer<typeof postSchema>;
export type PostSummary = z.infer<typeof postSummarySchema>;
export type PostStatus = Post["status"];
