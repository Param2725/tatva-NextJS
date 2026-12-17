import "server-only";
import { cache } from "react";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import starterContent from "@/content/services.json";
import { connectDb } from "@/lib/db";
import { serviceSchema, type Service } from "@/lib/service-schema";
import { ServiceModel } from "@/models/Service";

/**
 * Without a database, development and builds use the starter content.
 * A running production server must have one: showing starter content there
 * would silently hide every change made in admin.
 */
function canUseStarterContent() {
  return (
    !process.env.MONGODB_URI &&
    (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD)
  );
}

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
