import "server-only";
import { cache } from "react";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import starterContent from "@/content/services.json";
import { connectDb } from "@/lib/db";
import { serviceGroups, serviceSchema, type Service, type ServiceGroup } from "@/lib/service-schema";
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
  return docs.map((doc) => serviceSchema.parse(doc));
});

export async function getService(slug: string): Promise<Service | undefined> {
  return (await getServices()).find((service) => service.slug === slug);
}

export type ServiceGroupList = { id: ServiceGroup; label: string; services: Service[] };

export function groupServices(services: Service[]): ServiceGroupList[] {
  return (Object.keys(serviceGroups) as ServiceGroup[])
    .map((id) => ({
      id,
      label: serviceGroups[id],
      services: services.filter((service) => service.group === id),
    }))
    .filter((group) => group.services.length > 0);
}
