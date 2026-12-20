import { AdminModel } from "@/models/Admin";

/**
 * Accounts from before there were users have no access list. The oldest of them
 * becomes the main admin, unless there is one already. Safe to run at any time.
 */
export async function findMainAdmin() {
  const main = await AdminModel.findOne({ isMain: true }).lean();
  if (main) return main;
  return AdminModel.findOneAndUpdate(
    { access: { $exists: false } },
    { $set: { isMain: true } },
    { sort: { createdAt: 1, _id: 1 }, returnDocument: "after" },
  ).lean();
}
