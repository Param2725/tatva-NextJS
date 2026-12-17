import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/**
 * Admin pages are not listed here. They carry a "noindex" header instead
 * (next.config.ts), which search engines can only see if they may visit.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
