import type { z } from "zod";

/** One message per field, by its path, such as "sections.2.heading". */
export type Issues = Record<string, string>;

export function toIssues(error: z.ZodError): Issues {
  const issues: Issues = {};
  for (const issue of error.issues) issues[issue.path.join(".")] ??= issue.message;
  return issues;
}

export const takenAddress: Issues = { slug: "Another page uses this address. Choose a different one." };
