import "server-only";
import { otherService } from "@/lib/enquiry-fields";
import { PostModel } from "@/models/Post";
import { ServiceModel } from "@/models/Service";

const fixedPages: Record<string, string> = {
  "/": "Home",
  "/about-us": "About Us",
  "/services": "Services",
  "/contact": "Contact",
  "/blogs": "Blogs",
};

export type Names = {
  /** Every service that is on the website, in its order there. */
  published: string[];
  service: (slug: string) => string;
  page: (path: string) => string;
};

/** Names to show in place of addresses. */
export async function getNames(): Promise<Names> {
  const [services, posts] = await Promise.all([
    ServiceModel.find({}, "slug name status").sort({ order: 1, name: 1 }).lean(),
    PostModel.find({}, "slug title").lean(),
  ]);
  const serviceNames = new Map(services.map(({ slug, name }) => [slug, name]));
  serviceNames.set(otherService.slug, otherService.name);
  const postNames = new Map(posts.map(({ slug, title }) => [slug, title]));

  return {
    published: services.filter(({ status }) => status === "published").map(({ slug }) => slug),
    service: (slug) => serviceNames.get(slug) ?? slug,
    page(path) {
      const [, area, slug = "", ...rest] = path.split("/");
      if (area === "services" && !rest.length && slug) return serviceNames.get(slug) ?? path;
      if (area === "blogs" && !rest.length && slug) return postNames.get(slug) ?? path;
      return fixedPages[path] ?? path;
    },
  };
}
