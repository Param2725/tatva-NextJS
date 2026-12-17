import type { Metadata } from "next";
import type { Post } from "@/lib/post-schema";
import type { Service } from "@/lib/service-schema";
import { site } from "@/lib/site";

/** Text on the preview images of pages that are not services. */
export const socialPages = {
  home: "Business Registration for Startups & Industries",
  "about-us": "About Tatva Consultancy Services",
  services: "Registration, Certification & Approval Services",
  contact: "Get a Free Consultation",
  blogs: "Guides to Registration, Certification & Approvals",
} as const;

export const socialImageSize = { width: 1200, height: 630 };

type PageSeo = {
  title?: Metadata["title"];
  description: string;
  /** Address of the page, such as "/about-us". */
  path: string;
  /** Which preview image to use: a key of `socialPages`, a service slug, or "blogs/" and a post slug. */
  image: string;
};

/** Title, description, canonical address and social preview of one page. */
export function pageMetadata({ title, description, path, image }: PageSeo): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: "en_IN",
      url: path,
      images: [{ url: `/social/${image}`, ...socialImageSize, type: "image/png", alt: site.name }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export function serviceMetadata(service: Service): Metadata {
  return pageMetadata({
    // A title written for search engines is used exactly as it is.
    title: service.seoTitle ? { absolute: service.seoTitle } : service.title,
    description: service.seoDescription || service.summary,
    path: `/services/${service.slug}`,
    image: service.slug,
  });
}

/** For an address with nothing behind it. */
export const missingPage: Metadata = { title: "Page not found", robots: { index: false } };

/** Pages that list posts: the whole blog, a category, and the pages after the first. */
export function blogMetadata({ path, page = 1, category }: { path: string; page?: number; category?: string }): Metadata {
  const title = category ? `${category} Guides` : "Business Registration & Compliance Blogs";
  const suffix = page > 1 ? `, Page ${page}` : "";
  const metadata = pageMetadata({
    title: title + suffix,
    description: `${
      category
        ? `Posts about ${category} from Tatva Consultancy, Ahmedabad.`
        : "Guides from Tatva Consultancy on company registration, MSME, trademark, GeM, ISO and government approvals in India."
    }${page > 1 ? ` Page ${page}.` : ""}`,
    path,
    image: "blogs",
  });
  return { ...metadata, alternates: { canonical: path, types: { "application/rss+xml": "/blogs/feed.xml" } } };
}

export function postMetadata(post: Post): Metadata {
  const metadata = pageMetadata({
    title: post.seoTitle ? { absolute: post.seoTitle } : post.title,
    description: post.seoDescription || post.excerpt,
    path: `/blogs/${post.slug}`,
    image: `blogs/${post.slug}`,
  });
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt?.toISOString(),
      section: post.category,
    },
  };
}
