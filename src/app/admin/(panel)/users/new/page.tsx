import type { Metadata } from "next";
import { BackLink } from "@/components/admin/BackLink";
import { UserForm } from "@/components/admin/UserForm";
import { requireAccess } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Add user" };

export default async function NewUserPage() {
  await requireAccess("users");

  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/users">All users</BackLink>
      <h1 className="mb-6 text-2xl font-bold text-navy">Add a user</h1>
      <UserForm />
    </div>
  );
}
