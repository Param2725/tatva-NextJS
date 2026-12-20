"use server";

import {
  asAdmin,
  fail,
  isId,
  movePage,
  refreshSite,
  type ActionResult,
  type SaveResult,
} from "@/lib/admin/action";
import { checkService } from "@/lib/admin/check-service";
import { takenAddress } from "@/lib/admin/issues";
import { socialPages } from "@/lib/seo";
import { serviceSchema, type ServiceStatus } from "@/lib/service-schema";
import { PostModel } from "@/models/Post";
import { RedirectModel } from "@/models/Redirect";
import { ServiceModel } from "@/models/Service";
import { VisitModel } from "@/models/Visit";

const servicePath = (slug: string) => `/services/${slug}`;

/** After an address change: forwards the old one, and keeps posts and figures linked to the service. */
async function moveService(from: string, to: string) {
  await movePage(servicePath(from), servicePath(to));
  await PostModel.updateMany({ service: from }, { $set: { service: to } }, { timestamps: false });
  await VisitModel.updateMany({ service: from }, { $set: { service: to } });
}

type SaveInput = { id: string | null; version: string | null; service: unknown };

/** Saves a service. Pass `version: null` to save over someone else's changes. */
export async function saveService({ id, version, service: input }: SaveInput): Promise<SaveResult> {
  return asAdmin<SaveResult>("services", async () => {
    if (id !== null && !isId(id)) return fail("This service does not exist.");

    const checked = checkService(input);
    if (!checked.service) return fail("Some details need attention.", { issues: checked.issues });
    // Position and save time are not edited here. Leaving out undefined keeps empty fields out of the database.
    const { order, updatedAt, ...fields } = checked.service;
    const service = JSON.parse(JSON.stringify(fields)) as typeof fields;

    const isTaken = await ServiceModel.exists({ slug: service.slug, ...(id ? { _id: { $ne: id } } : {}) });
    if (isTaken || Object.hasOwn(socialPages, service.slug)) {
      return fail("Some details need attention.", { issues: takenAddress });
    }

    if (!id) {
      const last = await ServiceModel.findOne({}, "order").sort({ order: -1 }).lean();
      const created = await ServiceModel.create({ ...service, order: (last?.order ?? 0) + 1 });
      refreshSite();
      return { ok: true, id: String(created._id), version: created.updatedAt?.toISOString() ?? "" };
    }

    const before = await ServiceModel.findById(id, "slug updatedAt").lean();
    if (!before) return fail("This service has been deleted.");
    if (version !== null && before.updatedAt?.toISOString() !== version) {
      return fail("Someone else, or another tab, saved this service after you opened it.", { isConflict: true });
    }

    const saved = await ServiceModel.findByIdAndUpdate(id, { $set: service }, { returnDocument: "after" }).lean();
    if (!saved) return fail("This service has been deleted.");
    if (before.slug !== service.slug) await moveService(before.slug, service.slug);
    refreshSite();
    return { ok: true, id, version: saved.updatedAt?.toISOString() ?? "" };
  });
}

/** Publishes, unpublishes, archives or restores a service. */
export async function setServiceStatus(id: string, status: ServiceStatus): Promise<ActionResult> {
  return asAdmin<ActionResult>("services", async () => {
    if (!isId(id) || !["draft", "published", "archived"].includes(status)) return fail("This service does not exist.");
    const doc = await ServiceModel.findById(id).lean();
    if (!doc) return fail("This service has been deleted.");
    if (status === "published" && !serviceSchema.safeParse(doc).success) {
      return fail(`${doc.name} has missing details. Open it and press Publish to see what to fill in.`);
    }
    await ServiceModel.updateOne({ _id: id }, { $set: { status } });
    refreshSite();
    return { ok: true };
  });
}

/** Sets the order in which services appear on the site. */
export async function reorderServices(ids: string[]): Promise<ActionResult> {
  return asAdmin<ActionResult>("services", async () => {
    if (!Array.isArray(ids) || ids.length > 500 || !ids.every(isId)) return fail("The order was not saved. Reload the page.");
    await ServiceModel.bulkWrite(
      ids.map((id, index) => ({
        updateOne: { filter: { _id: id }, update: { $set: { order: index + 1 } }, timestamps: false },
      })),
    );
    refreshSite();
    return { ok: true };
  });
}

/** Deletes an archived service for good. The name must be typed to confirm. */
export async function deleteService(id: string, typedName: string): Promise<ActionResult> {
  return asAdmin<ActionResult>("services", async () => {
    const doc = isId(id) ? await ServiceModel.findById(id, "slug name status").lean() : null;
    if (!doc) return fail("This service has already been deleted.");
    if (doc.status !== "archived") return fail("Move this service to the archive first.");
    if (String(typedName).trim() !== doc.name) return fail("The name does not match.");
    await ServiceModel.deleteOne({ _id: id, status: "archived" });
    await RedirectModel.deleteMany({ to: servicePath(doc.slug) });
    await PostModel.updateMany({ service: doc.slug }, { $set: { service: "" } }, { timestamps: false });
    refreshSite();
    return { ok: true };
  });
}
