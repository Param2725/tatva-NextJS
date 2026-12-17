import { serviceDraftSchema, serviceSchema } from "@/lib/service-schema";

/** One message per field, by its path, such as "sections.2.heading". */
export type Issues = Record<string, string>;

/** Checks a service against the rules for its status. The editor and the server both use this. */
export function checkService(input: unknown) {
  const isPublished = (input as { status?: unknown } | null)?.status === "published";
  const parsed = (isPublished ? serviceSchema : serviceDraftSchema).safeParse(input);
  if (parsed.success) return { service: parsed.data };

  const issues: Issues = {};
  for (const issue of parsed.error.issues) issues[issue.path.join(".")] ??= issue.message;
  return { issues };
}
