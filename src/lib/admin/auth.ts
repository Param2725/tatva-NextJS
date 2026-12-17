import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { checkPassword } from "@/lib/admin/password";
import { connectDb } from "@/lib/db";
import { site } from "@/lib/site";
import { AdminModel, AdminSessionModel } from "@/models/Admin";

const cookieName = "tatva_admin";
const sessionLength = 7 * 24 * 60 * 60;

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Signs in and sets the cookie. Returns false if the details are wrong. */
export async function signIn(username: string, password: string) {
  await connectDb();
  const admin = await AdminModel.findById(username.trim().toLowerCase()).lean();
  if (!(await checkPassword(password, admin?.passwordHash)) || !admin) return false;

  const token = randomBytes(32).toString("base64url");
  await AdminSessionModel.create({
    _id: hashToken(token),
    username: admin._id,
    expiresAt: new Date(Date.now() + sessionLength * 1000),
  });
  (await cookies()).set(cookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: site.url.startsWith("https:"),
    path: "/",
    maxAge: sessionLength,
  });
  return true;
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

/** The signed-in username, or null. Every server action must check this itself. */
export const getAdmin = cache(async () => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  await connectDb();
  const session = await AdminSessionModel.findOne({ _id: hashToken(token), expiresAt: { $gt: new Date() } }).lean();
  return session?.username ?? null;
});

/** For pages: sends visitors who are not signed in to the login page. */
export async function requireAdmin() {
  return (await getAdmin()) ?? redirect("/admin/login");
}
