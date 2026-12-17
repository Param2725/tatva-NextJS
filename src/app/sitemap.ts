import type { MetadataRoute } from "next";
import { getServices } from "@/lib/services";
import { site } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();

  return [
    ...["/", "/about-us", "/services", "/contact"].map((path) => ({ url: `${site.url}${path}` })),
    ...services.map((service) => ({
      url: `${site.url}/services/${service.slug}`,
      lastModified: service.updatedAt,
    })),
  ];
}
