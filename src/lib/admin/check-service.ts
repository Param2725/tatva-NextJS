import { toIssues } from "@/lib/admin/issues";
import { serviceDraftSchema, serviceSchema } from "@/lib/service-schema";

/** Checks a service against the rules for its status. The editor and the server both use this. */
export function checkService(input: unknown) {
  const isPublished = (input as { status?: unknown } | null)?.status === "published";
  const parsed = (isPublished ? serviceSchema : serviceDraftSchema).safeParse(input);
  return parsed.success ? { service: parsed.data } : { issues: toIssues(parsed.error) };
}
