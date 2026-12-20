import "server-only";
import { sectionKeys, type Section } from "@/lib/admin/access";
import { connectDb } from "@/lib/db";
import { AdminModel, type Admin } from "@/models/Admin";

export type UserRow = { username: string; isMain: boolean; isBlocked: boolean; access: Section[] };

const toRow = ({ _id, isMain = false, isBlocked = false, access = sectionKeys }: Admin): UserRow => ({
  username: _id,
  isMain,
  isBlocked,
  access: [...access],
});

/** Everyone who has an account, with the main admin first. Password hashes never leave the database. */
export async function listUsers(): Promise<UserRow[]> {
  await connectDb();
  const users = await AdminModel.find({}, "-passwordHash").sort({ _id: 1 }).lean();
  return users.map(toRow).sort((a, b) => Number(b.isMain) - Number(a.isMain));
}

export async function getUser(username: string): Promise<UserRow | null> {
  await connectDb();
  const user = await AdminModel.findById(username, "-passwordHash").lean();
  return user && toRow(user);
}
