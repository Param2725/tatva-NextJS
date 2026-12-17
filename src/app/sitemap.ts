import type { MetadataRoute } from "next";
import { getCategories, getPosts } from "@/lib/posts";
import { getServices } from "@/lib/services";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, posts, categories] = await Promise.all([getServices(), getPosts(), getCategories()]);

  return [
    ...["/", "/about-us", "/services", "/contact", ...(posts.length ? ["/blogs"] : [])].map((path) => ({ url: `${site.url}${path}` })),
    ...services.map((service) => ({
      url: `${site.url}/services/${service.slug}`,
      lastModified: service.updatedAt,
    })),
    ...categories.map(({ slug }) => ({ url: `${site.url}/blogs/category/${slug}` })),
    ...posts.map((post) => ({ url: `${site.url}/blogs/${post.slug}`, lastModified: post.updatedAt })),
  ];
}
