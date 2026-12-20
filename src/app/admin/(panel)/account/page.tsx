import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { sections } from "@/lib/admin/access";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const { username, isMain, access } = await requireAdmin();
  const open = sections.filter(({ key }) => access.includes(key)).map(({ label }) => label);

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold text-navy">My Account</h1>
      <p className="mt-1 mb-6 break-words text-gray-700">
        You are signed in as <strong className="font-semibold text-gray-900">{username}</strong>.{" "}
        {isMain ? "As the main admin, you can open everything and manage users." : `You can open: ${open.join(", ")}.`}
      </p>
      <PasswordForm />
    </div>
  );
}
