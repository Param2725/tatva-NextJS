import { Plus } from "lucide-react";
import type { Metadata } from "next";
import { buttons } from "@/components/admin/styles";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { UserList } from "@/components/admin/UserList";
import { requireAccess } from "@/lib/admin/auth";
import { listUsers } from "@/lib/admin/users";

export const metadata: Metadata = { title: "Users" };

export default async function UsersPage() {
  await requireAccess("users");

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-navy">Users</h1>
        <AdminLink href="/admin/users/new" className={buttons.primary}>
          <Plus size={16} aria-hidden />
          Add User
        </AdminLink>
      </div>
      <UserList users={await listUsers()} />
    </>
  );
}
