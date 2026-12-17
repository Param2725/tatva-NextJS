import { Schema, model, models, type Model } from "mongoose";

/** A picture uploaded in the admin, already resized and saved as WebP. */
export type Media = { _id: string; data: Buffer; width: number; height: number; createdAt: Date };

const mediaMongoSchema = new Schema<Media>(
  {
    _id: { type: String, required: true },
    data: { type: Buffer, required: true },
    width: { type: Number, required: true },
    height: { type: Number, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const MediaModel: Model<Media> =
  (models.Media as Model<Media> | undefined) ?? model<Media>("Media", mediaMongoSchema);
