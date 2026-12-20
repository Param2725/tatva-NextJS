"use server";

import { z } from "zod";
import { passwordSchema } from "@/lib/admin/access";
import { asAdmin, fail, type ActionResult } from "@/lib/admin/action";
import { endOtherSessions } from "@/lib/admin/auth";
import { toIssues } from "@/lib/admin/issues";
import { checkPassword, hashPassword } from "@/lib/admin/password";
import { isRateLimited } from "@/lib/rate-limit";
import { AdminModel } from "@/models/Admin";

// Someone who finds a signed-in computer must not be able to keep guessing the password.
const limit = { name: "own-password", max: 10, minutes: 15 };

const schema = z.object({ current: z.string().min(1, "Type your current password").max(200), password: passwordSchema });

/** Changes your own password, and signs you out on every other device. */
export async function changeOwnPassword(input: unknown): Promise<ActionResult> {
  return asAdmin<ActionResult>(null, async ({ username }) => {
    const checked = schema.safeParse(input);
    if (!checked.success) return fail("Some details need attention.", { issues: toIssues(checked.error) });
    if (await isRateLimited(limit, username)) return fail("Too many attempts. Wait 15 minutes, then try again.");

    const { current, password } = checked.data;
    const account = await AdminModel.findById(username).lean();
    if (!(await checkPassword(current, account?.passwordHash))) {
      return fail("Some details need attention.", { issues: { current: "This is not your current password" } });
    }
    await AdminModel.updateOne({ _id: username }, { $set: { passwordHash: await hashPassword(password) } });
    await endOtherSessions(username);
    return { ok: true };
  });
}
