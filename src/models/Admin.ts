import { Schema, model, models, type Model } from "mongoose";
import { sectionKeys, type Section } from "@/lib/admin/access";

/**
 * Someone who may sign in to /admin. The main admin is created with `npm run admin`,
 * and adds everyone else at /admin/users. The ID is the username.
 */
export type Admin = {
  _id: string;
  passwordHash: string;
  /** May open everything and manage users. There is one. */
  isMain?: boolean;
  /** What this person may open. Accounts from before there were users have none, and may open everything. */
  access?: Section[];
  /** Cannot sign in until this is lifted. */
  isBlocked?: boolean;
  createdAt?: Date;
};

/** A signed-in browser. Only a hash of its cookie is stored, and MongoDB deletes it once it expires. */
export type AdminSession = { _id: string; username: string; expiresAt: Date };

const adminMongoSchema = new Schema<Admin>(
  {
    _id: { type: String, required: true },
    passwordHash: { type: String, required: true },
    isMain: Boolean,
    access: { type: [{ type: String, enum: sectionKeys }], default: undefined },
    isBlocked: Boolean,
  },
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
