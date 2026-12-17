import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDb } from "@/lib/db";
import { serviceDraftSchema, type Service, type ServiceStatus } from "@/lib/service-schema";
import { ServiceModel } from "@/models/Service";

export type ServiceRow = {
  id: string;
  slug: string;
  name: string;
  icon: string;
  status: ServiceStatus;
  updatedAt: string;
};

/** `version` is the time of the last save. It shows whether someone else saved in between. */
export type EditableService = { id: string; version: string; service: Service };

/** Every service in display order, whatever its status. */
export async function listServices(): Promise<ServiceRow[]> {
  await connectDb();
  const docs = await ServiceModel.find({}, "slug name icon status updatedAt").sort({ order: 1, name: 1 }).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    slug: doc.slug,
    name: doc.name,
    icon: doc.icon,
    status: doc.status,
    updatedAt: doc.updatedAt?.toISOString() ?? "",
  }));
}

export async function getEditableService(id: string): Promise<EditableService | null> {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const doc = await ServiceModel.findById(id).lean();
  if (!doc) return null;
  const service = serviceDraftSchema.parse(doc);
  return { id, version: service.updatedAt?.toISOString() ?? "", service };
}
