import type { Metadata } from "next";
import type { Service } from "@/lib/service-schema";
import { site } from "@/lib/site";

/** Text on the preview images of pages that are not services. */
export const socialPages = {
  home: "Business Registration for Startups & Industries",
  "about-us": "About Tatva Consultancy Services",
  services: "Registration, Certification & Approval Services",
  contact: "Get a Free Consultation",
} as const;

export const socialImageSize = { width: 1200, height: 630 };

type PageSeo = {
  title?: Metadata["title"];
  description: string;
  /** Address of the page, such as "/about-us". */
  path: string;
  /** Which preview image to use: a key of `socialPages`, or a service slug. */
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
