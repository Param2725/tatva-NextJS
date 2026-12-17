import { Schema, model, models, type Model } from "mongoose";

/** Sends visitors of an old address to the new one, for example after a slug changes. */
export type Redirect = { from: string; to: string };

/** Pages of this site only, so a redirect can never lead visitors elsewhere. */
const sitePath = { type: String, required: true, trim: true, match: /^\/(?![/\\])\S*$/ };

const redirectMongoSchema = new Schema<Redirect>(
  { from: { ...sitePath, unique: true }, to: sitePath },
  { timestamps: true },
);

export const RedirectModel: Model<Redirect> =
  (models.Redirect as Model<Redirect> | undefined) ?? model<Redirect>("Redirect", redirectMongoSchema);
