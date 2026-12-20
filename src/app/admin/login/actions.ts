"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/admin/auth";
import { isRateLimited } from "@/lib/rate-limit";

// Counted for each username, so nobody can keep guessing the password of one account.
const limit = { name: "login", max: 10, minutes: 15 };

/** Returns a message if signing in failed. */
export async function login(_previous: string, form: FormData): Promise<string> {
  const username = String(form.get("username") ?? "").trim().toLowerCase().slice(0, 100);
  const password = String(form.get("password") ?? "").slice(0, 200);
  if (!username || !password) return "Enter your username and password.";
  if (await isRateLimited(limit, username)) return "Too many attempts. Wait 15 minutes, then try again.";

  try {
    const result = await signIn(username, password);
    if (result === "wrong") return "The username or password is wrong.";
    if (result === "blocked") return "This account is blocked. Ask the main admin to let you in again.";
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
