import "server-only";
import { isValidObjectId } from "mongoose";
import type { ContentRow } from "@/components/admin/ContentList";
import { connectDb } from "@/lib/db";
import { reviewDraftSchema, type Review } from "@/lib/review-schema";
import { ReviewModel } from "@/models/Review";

export type EditableReview = { id: string; version: string; review: Review };

/** Every review in display order, whatever its status. */
export async function listReviews(): Promise<ContentRow[]> {
  await connectDb();
  const docs = await ReviewModel.find({}, "name role company status updatedAt").sort({ order: 1, _id: 1 }).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    name: doc.company,
    detail: [doc.name, doc.role].filter(Boolean).join(", "),
    path: "/#testimonials",
    status: doc.status,
    updatedAt: doc.updatedAt?.toISOString() ?? "",
  }));
}

export async function getEditableReview(id: string): Promise<EditableReview | null> {
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const doc = await ReviewModel.findById(id).lean();
  if (!doc) return null;
  const review = reviewDraftSchema.parse(doc);
  return { id, version: review.updatedAt?.toISOString() ?? "", review };
}
