import "server-only";
import { cache } from "react";
import starterContent from "@/content/services.json";
import { connectDb } from "@/lib/db";
import { serviceSchema, type Service } from "@/lib/service-schema";
import { canUseStarterContent } from "@/lib/starter-content";
import { ServiceModel } from "@/models/Service";

/** Published services in display order. */
export const getServices = cache(async (): Promise<Service[]> => {
  if (canUseStarterContent()) {
    return serviceSchema
      .array()
      .parse(starterContent)
      .filter((service) => service.status === "published")
      .sort((a, b) => a.order - b.order);
  }

  await connectDb();
  const docs = await ServiceModel.find({ status: "published" }).sort({ order: 1, name: 1 }).lean();
  return docs.flatMap((doc) => {
    const service = serviceSchema.safeParse(doc);
    if (service.success) return service.data;
    // Leave out the faulty one, so it cannot take the rest of the site down.
    console.error(`Service "${doc.slug}" is not shown because it is incomplete:`, service.error.issues);
    return [];
  });
});

export async function getService(slug: string): Promise<Service | undefined> {
  return (await getServices()).find((service) => service.slug === slug);
}
