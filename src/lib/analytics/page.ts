import { readUrl } from "@/lib/analytics/url";
import { site } from "@/lib/site";

/** The same page always gets the same address. Returns null for pages that are not counted. */
export function cleanPage(page: string) {
  const path = readUrl(page, site.url)?.pathname.replace(/\/+$/, "").slice(0, 200) || "/";
  return /^\/(admin|api)(\/|$)/.test(path) ? null : path;
}

/** The service that a page is about, if it is a service page. */
export const serviceOf = (page: string) => /^\/services\/([^/]+)$/.exec(page)?.[1];
