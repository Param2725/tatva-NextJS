import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Logo } from "@/components/site/Logo";
import { getAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  // If the database is down, show the form. Signing in then explains the problem.
  if (await getAdmin().catch(() => null)) redirect("/admin");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-linear-135 from-navy to-blue-deep px-4 py-12">
      <Logo className="text-[2.5rem]" />
      <div className="w-full max-w-sm rounded-2xl bg-white p-7 shadow-[0_16px_48px_rgba(0,0,0,0.25)] sm:p-8">
        <h1 className="mb-6 text-xl font-bold text-navy">Sign in to admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
