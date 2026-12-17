import { Schema, model, models, type Model } from "mongoose";

/** Counts requests of one kind, such as sign-in attempts for one username. MongoDB deletes each record once it expires. */
export type RateLimit = { _id: string; count: number; expiresAt: Date };

const rateLimitMongoSchema = new Schema<RateLimit>({
  _id: { type: String, required: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const RateLimitModel: Model<RateLimit> =
  (models.RateLimit as Model<RateLimit> | undefined) ?? model<RateLimit>("RateLimit", rateLimitMongoSchema);
