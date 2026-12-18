import { toIssues } from "@/lib/admin/issues";
import { reviewDraftSchema, reviewSchema } from "@/lib/review-schema";

/** Checks a review against the rules for its status. The editor and the server both use this. */
export function checkReview(input: unknown) {
  const isPublished = (input as { status?: unknown } | null)?.status === "published";
  const parsed = (isPublished ? reviewSchema : reviewDraftSchema).safeParse(input);
  return parsed.success ? { review: parsed.data } : { issues: toIssues(parsed.error) };
}
