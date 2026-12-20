"use server";

import { asAdmin, fail, isId, refreshSite, type ActionResult, type SaveResult } from "@/lib/admin/action";
import { checkReview } from "@/lib/admin/check-review";
import { reviewSchema, type ReviewStatus } from "@/lib/review-schema";
import { ReviewModel } from "@/models/Review";

type SaveInput = { id: string | null; version: string | null; review: unknown };

/** Saves a review. Pass `version: null` to save over someone else's changes. */
export async function saveReview({ id, version, review: input }: SaveInput): Promise<SaveResult> {
  return asAdmin<SaveResult>("reviews", async () => {
    if (id !== null && !isId(id)) return fail("This review does not exist.");

    const checked = checkReview(input);
    if (!checked.review) return fail("Some details need attention.", { issues: checked.issues });
    // Position and save time are not edited here.
    const { order, updatedAt, ...review } = checked.review;

    if (!id) {
      const last = await ReviewModel.findOne({}, "order").sort({ order: -1 }).lean();
      const created = await ReviewModel.create({ ...review, order: (last?.order ?? 0) + 1 });
      refreshSite();
      return { ok: true, id: String(created._id), version: created.updatedAt?.toISOString() ?? "" };
    }

    const before = await ReviewModel.findById(id, "updatedAt").lean();
    if (!before) return fail("This review has been deleted.");
    if (version !== null && before.updatedAt?.toISOString() !== version) {
      return fail("Someone else, or another tab, saved this review after you opened it.", { isConflict: true });
    }

    const saved = await ReviewModel.findByIdAndUpdate(id, { $set: review }, { returnDocument: "after" }).lean();
    if (!saved) return fail("This review has been deleted.");
    refreshSite();
    return { ok: true, id, version: saved.updatedAt?.toISOString() ?? "" };
  });
}

/** Publishes, unpublishes, archives or restores a review. */
export async function setReviewStatus(id: string, status: ReviewStatus): Promise<ActionResult> {
  return asAdmin<ActionResult>("reviews", async () => {
    if (!isId(id) || !["draft", "published", "archived"].includes(status)) return fail("This review does not exist.");
    const doc = await ReviewModel.findById(id).lean();
    if (!doc) return fail("This review has been deleted.");
    if (status === "published" && !reviewSchema.safeParse(doc).success) {
      return fail(`The review from ${doc.company} has missing details. Open it and press Publish to see what to fill in.`);
    }
    await ReviewModel.updateOne({ _id: id }, { $set: { status } });
    refreshSite();
    return { ok: true };
  });
}

/** Sets the order in which reviews appear on the site. */
export async function reorderReviews(ids: string[]): Promise<ActionResult> {
  return asAdmin<ActionResult>("reviews", async () => {
    if (!Array.isArray(ids) || ids.length > 500 || !ids.every(isId)) return fail("The order was not saved. Reload the page.");
    await ReviewModel.bulkWrite(
      ids.map((id, index) => ({
        updateOne: { filter: { _id: id }, update: { $set: { order: index + 1 } }, timestamps: false },
      })),
    );
    refreshSite();
    return { ok: true };
  });
}

/** Deletes an archived review for good. The company must be typed to confirm. */
export async function deleteReview(id: string, typedName: string): Promise<ActionResult> {
  return asAdmin<ActionResult>("reviews", async () => {
    const doc = isId(id) ? await ReviewModel.findById(id, "company status").lean() : null;
    if (!doc) return fail("This review has already been deleted.");
    if (doc.status !== "archived") return fail("Move this review to the archive first.");
    if (String(typedName).trim() !== doc.company) return fail("The name does not match.");
    await ReviewModel.deleteOne({ _id: id, status: "archived" });
    refreshSite();
    return { ok: true };
  });
}
