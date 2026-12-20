import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { canOpen, homeOf, sectionKeys, type Area, type SignedIn } from "@/lib/admin/access";
import { findMainAdmin } from "@/lib/admin/main-admin";
import { checkPassword } from "@/lib/admin/password";
import { connectDb } from "@/lib/db";
import { site } from "@/lib/site";
import { AdminModel, AdminSessionModel } from "@/models/Admin";

const cookieName = "tatva_admin";
/** Stays after signing out, so the team's own visits are never counted. */
const teamCookieName = "tatva_team";
const sessionLength = 7 * 24 * 60 * 60;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Signs in and sets the cookie, unless the details are wrong or the account is blocked. */
export async function signIn(username: string, password: string): Promise<"ok" | "wrong" | "blocked"> {
  await connectDb();
  const admin = await AdminModel.findById(username.trim().toLowerCase()).lean();
  if (!(await checkPassword(password, admin?.passwordHash)) || !admin) return "wrong";
  if (admin.isBlocked) return "blocked";

  const token = randomBytes(32).toString("base64url");
  await AdminSessionModel.create({
    _id: hashToken(token),
    username: admin._id,
    expiresAt: new Date(Date.now() + sessionLength * 1000),
  });
  const store = await cookies();
  const options = { httpOnly: true, sameSite: "lax", secure: site.url.startsWith("https:"), path: "/" } as const;
  store.set(cookieName, token, { ...options, maxAge: sessionLength });
  store.set(teamCookieName, "1", { ...options, maxAge: 400 * 24 * 60 * 60 });
  return "ok";
}

/** True in a browser where someone has signed in to the admin. */
export async function isTeamBrowser() {
  const store = await cookies();
  return store.has(cookieName) || store.has(teamCookieName);
}

export async function signOut() {
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (token) {
    await connectDb();
    await AdminSessionModel.deleteOne({ _id: hashToken(token) });
  }
  store.delete(cookieName);
}

/** After a password change: signs the account out everywhere except in this browser. */
export async function endOtherSessions(username: string) {
  const token = (await cookies()).get(cookieName)?.value ?? "";
  await AdminSessionModel.deleteMany({ username, _id: { $ne: hashToken(token) } });
}

/**
 * Who is signed in and what they may open, or null. Read from the database on
 * every request, so taking access away works at once.
 */
export const getAdmin = cache(async (): Promise<SignedIn | null> => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  await connectDb();
  const session = await AdminSessionModel.findOne({ _id: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
  const admin = session && (await AdminModel.findById(session.username, "-passwordHash").lean());
  if (!admin || admin.isBlocked) return null;

  const isOld = !admin.access && admin.isMain === undefined;
  const isMain = isOld ? (await findMainAdmin())?._id === admin._id : admin.isMain === true;
  return { username: admin._id, isMain, access: [...(admin.access ?? sectionKeys)] };
});

/** For pages that everyone may open: sends visitors who are not signed in to the login page. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}

/** For all other pages: also sends people away who may not open this part. */
export async function requireAccess(area: Area) {
  const admin = await requireAdmin();
  if (!canOpen(admin, area)) redirect(homeOf(admin));
  return admin;
}
