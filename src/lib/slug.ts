import { z } from "zod";

/** The last part of a page address, such as "gem-registration". */
export const slugSchema = z
  .string()
  .trim()
  .max(100, "Use 100 characters or fewer")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens, such as gem-registration");

/** "GST & Tax Filing" becomes "gst-and-tax-filing". */
export function toSlug(name: string) {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "-")
    .slice(0, 100)
    .replace(/-$/, "");
}
