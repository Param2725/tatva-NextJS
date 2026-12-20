"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { newUserSchema, passwordSchema, userSchema } from "@/lib/admin/access";
import { asAdmin, fail, type ActionResult } from "@/lib/admin/action";
import { toIssues } from "@/lib/admin/issues";
import { hashPassword } from "@/lib/admin/password";
import { AdminModel, AdminSessionModel } from "@/models/Admin";

/* Only the main admin may run these. Their own account cannot be blocked or deleted. */

const attention = "Some details need attention.";
const gone = "This user was deleted or renamed. Go back to the list and try again.";
const taken = { issues: { username: "Someone else has this username. Choose a different one." } };

/** Anything that is not text finds nobody. */
const toName = (input: unknown) => z.string().max(100).catch("").parse(input);
const isDuplicate = (error: unknown) => (error as { code?: unknown } | null)?.code === 11000;

export async function createUser(input: unknown): Promise<ActionResult> {
  return asAdmin<ActionResult>("users", async () => {
    const checked = newUserSchema.safeParse(input);
    if (!checked.success) return fail(attention, { issues: toIssues(checked.error) });
    const { username, password, access } = checked.data;

    try {
      await AdminModel.create({ _id: username, passwordHash: await hashPassword(password), isMain: false, access });
    } catch (error) {
      if (isDuplicate(error)) return fail(attention, taken);
      throw error;
    }
    revalidatePath("/admin/users");
    return { ok: true };
  });
}

/** Changes the username and what the person may open. They stay signed in. */
export async function updateUser(currentName: string, input: unknown): Promise<ActionResult> {
  return asAdmin<ActionResult>("users", async () => {
    const before = await AdminModel.findById(toName(currentName)).lean();
    if (!before) return fail(gone);

    // The main admin may open everything, so there is nothing to choose.
    const checked = (before.isMain ? userSchema.omit({ access: true }) : userSchema).safeParse(input);
    if (!checked.success) return fail(attention, { issues: toIssues(checked.error) });
    const { username, ...changes } = checked.data;

    if (username === before._id) {
      await AdminModel.updateOne({ _id: username }, { $set: changes });
    } else {
      // The username is the ID, which MongoDB cannot change, so the account moves to a new one.
      const { _id, passwordHash, isMain, access, isBlocked, createdAt } = before;
      try {
        await AdminModel.create({ _id: username, passwordHash, isMain, access, isBlocked, createdAt, ...changes });
      } catch (error) {
        if (isDuplicate(error)) return fail(attention, taken);
        throw error;
      }
      await AdminSessionModel.updateMany({ username: _id }, { $set: { username } });
      await AdminModel.deleteOne({ _id });
    }
    // The form loads the pages again. Doing it here would show the old address as missing.
    return { ok: true };
  });
}

/** Sets a new password for someone else, and signs them out everywhere. */
export async function setUserPassword(username: string, password: unknown): Promise<ActionResult> {
  return asAdmin<ActionResult>("users", async () => {
    const checked = passwordSchema.safeParse(password);
    if (!checked.success) return fail(attention, { issues: { password: checked.error.issues[0]?.message ?? "" } });

    const _id = toName(username);
    const passwordHash = await hashPassword(checked.data);
    const { matchedCount } = await AdminModel.updateOne({ _id, isMain: { $ne: true } }, { $set: { passwordHash } });
    if (!matchedCount) return fail(gone);
    await AdminSessionModel.deleteMany({ username: _id });
    return { ok: true };
  });
}

/** A blocked person is signed out at once and cannot sign in, but keeps their account. */
export async function setUserBlocked(username: string, isBlocked: boolean): Promise<ActionResult> {
  return asAdmin<ActionResult>("users", async () => {
    const _id = toName(username);
    const { matchedCount } = await AdminModel.updateOne(
      { _id, isMain: { $ne: true } },
      { $set: { isBlocked: isBlocked === true } },
    );
    if (!matchedCount) return fail(gone);
    if (isBlocked) await AdminSessionModel.deleteMany({ username: _id });
    revalidatePath("/admin/users");
    return { ok: true };
  });
}

/** Deletes an account for good. The username must be typed to confirm. */
export async function deleteUser(username: string, typedName: string): Promise<ActionResult> {
  return asAdmin<ActionResult>("users", async () => {
    const _id = toName(username);
    if (toName(typedName).trim() !== _id) return fail("The username does not match.");
    const { deletedCount } = await AdminModel.deleteOne({ _id, isMain: { $ne: true } });
    if (!deletedCount) return fail(gone);
    await AdminSessionModel.deleteMany({ username: _id });
    revalidatePath("/admin/users");
    return { ok: true };
  });
}
