import { toIssues, type Issues } from "@/lib/admin/issues";
import { postDraftSchema, postSchema } from "@/lib/post-schema";

/** Checks a post against the rules for its status. The editor and the server both use this. */
export function checkPost(input: unknown) {
  const isPublished = (input as { status?: unknown } | null)?.status === "published";
  const parsed = (isPublished ? postSchema : postDraftSchema).safeParse(input);
  if (parsed.success) return { post: parsed.data };

  // The text is one field in the editor, so its messages are shown together.
  const issues: Issues = {};
  for (const [path, message] of Object.entries(toIssues(parsed.error))) issues[path.replace(/^body\..*/, "body")] ??= message;
  return { issues };
}
