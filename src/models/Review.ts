import { Schema, model, models, type Model } from "mongoose";
import type { Review } from "@/lib/review-schema";

const reviewMongoSchema = new Schema<Review>(
  {
    name: { type: String, default: "", trim: true },
    role: { type: String, default: "", trim: true },
    company: { type: String, required: true, trim: true },
    service: { type: String, default: "" },
    text: { type: String, default: "" },
    rating: { type: Number, default: 5, min: 1, max: 5 },
    initials: { type: String, default: "" },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ["draft", "published", "archived"], default: "draft" },
  },
  { timestamps: true },
);

reviewMongoSchema.index({ status: 1, order: 1 });

export const ReviewModel: Model<Review> =
  (models.Review as Model<Review> | undefined) ?? model<Review>("Review", reviewMongoSchema);
