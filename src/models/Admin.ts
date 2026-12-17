import { Schema, model, models, type Model } from "mongoose";

/** Someone who may sign in to /admin. Created with `npm run admin`. */
export type Admin = { _id: string; passwordHash: string };

/** A signed-in browser. Only a hash of its cookie is stored, and MongoDB deletes it once it expires. */
export type AdminSession = { _id: string; username: string; expiresAt: Date };

const adminMongoSchema = new Schema<Admin>(
  { _id: { type: String, required: true }, passwordHash: { type: String, required: true } },
  { timestamps: true },
);

const sessionMongoSchema = new Schema<AdminSession>({
  _id: { type: String, required: true },
  username: { type: String, required: true, index: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

export const AdminModel: Model<Admin> =
  (models.Admin as Model<Admin> | undefined) ?? model<Admin>("Admin", adminMongoSchema);
export const AdminSessionModel: Model<AdminSession> =
  (models.AdminSession as Model<AdminSession> | undefined) ?? model<AdminSession>("AdminSession", sessionMongoSchema);
