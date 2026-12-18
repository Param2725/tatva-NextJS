import "server-only";
import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { getAdmin } from "@/lib/admin/auth";
import type { Issues } from "@/lib/admin/issues";
import { connectDb } from "@/lib/db";
import { RedirectModel } from "@/models/Redirect";
import { VisitModel } from "@/models/Visit";

/* Shared by the actions that change services, posts and reviews. */

export type ActionError = { ok: false; message: string; issues?: Issues; isConflict?: boolean };
export type ActionResult = { ok: true } | ActionError;
export type SaveResult = { ok: true; id: string; version: string } | ActionError;

export const fail = (message: string, more?: Omit<ActionError, "ok" | "message">): ActionError => ({
  ok: false,
  message,
  ...more,
});

/** Runs an action for a signed-in admin only, and turns faults into a message. */
export async function asAdmin<T>(action: () => Promise<T>): Promise<T | ActionError> {
  try {
    if (!(await getAdmin())) {
      return fail("You are signed out. Sign in again in another tab, then come back and try again.");
    }
    await connectDb();
    return await action();
  } catch (error) {
    console.error("Admin action failed:", error);
    return fail("That did not work because of a fault on the server. Try again in a moment.");
  }
}

/**
 * Rebuilds every public page, because the footer and forms list the services.
 * A page being built during the save may hold the old details, so this runs
 * once more when such a page is finished.
 */
export function refreshSite() {
  revalidatePath("/", "layout");
  after(async () => {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    revalidatePath("/", "layout");
  });
}

export const isId = (id: unknown): id is string => typeof id === "string" && isValidObjectId(id);

/** After an address change: forwards visitors of the old one, and keeps its figures on the dashboard. */
export async function movePage(from: string, to: string) {
  await RedirectModel.deleteMany({ from: to });
  await RedirectModel.updateMany({ to: from }, { $set: { to } });
  await RedirectModel.updateOne({ from }, { $set: { to } }, { upsert: true });
  await VisitModel.updateMany({ page: from }, { $set: { page: to } });
}
