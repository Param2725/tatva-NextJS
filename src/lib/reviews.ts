import "server-only";
import { cache } from "react";
import starterReviews from "@/content/testimonials.json";
import { connectDb } from "@/lib/db";
import { reviewSchema, toShownReview, type Review, type ShownReview } from "@/lib/review-schema";
import { canUseStarterContent } from "@/lib/starter-content";
import { ReviewModel } from "@/models/Review";

/** Published client letters in display order. */
export const getReviews = cache(async (): Promise<ShownReview[]> => {
  if (canUseStarterContent()) {
    return reviewSchema
      .array()
      .parse(starterReviews)
      .map((review, index) => toShownReview(review, String(index), index));
  }

  await connectDb();
  const docs = await ReviewModel.find({ status: "published" }).sort({ order: 1, _id: 1 }).lean();
  return docs
    .flatMap((doc): { id: string; review: Review }[] => {
      const review = reviewSchema.safeParse(doc);
      if (review.success) return [{ id: String(doc._id), review: review.data }];
      // Leave out the faulty one, so it cannot take the home page down.
      console.error(`The review from "${doc.company}" is not shown because it is incomplete:`, review.error.issues);
      return [];
    })
    .map(({ id, review }, index) => toShownReview(review, id, index));
});
