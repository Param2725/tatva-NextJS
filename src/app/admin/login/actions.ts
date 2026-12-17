"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/admin/auth";
import { isRateLimited } from "@/lib/rate-limit";

const limit = { name: "login", max: 10, minutes: 15 };

/** Returns a message if signing in failed. */
export async function login(_previous: string, form: FormData): Promise<string> {
  const username = String(form.get("username") ?? "");
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!username.trim() || !password) return "Enter your username and password.";
  if (await isRateLimited(await headers(), limit)) return "Too many attempts. Wait 15 minutes, then try again.";

  try {
    if (!(await signIn(username.slice(0, 100), password))) return "The username or password is wrong.";
  } catch (error) {
    console.error("Sign-in failed:", error);
    return "Sign-in is not working because the database cannot be reached. Try again in a moment.";
  }
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin/login");
}
