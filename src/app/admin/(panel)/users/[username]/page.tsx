import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/admin/BackLink";
import { PasswordForm } from "@/components/admin/PasswordForm";
import { UserForm } from "@/components/admin/UserForm";
import { requireAccess } from "@/lib/admin/auth";
import { getUser } from "@/lib/admin/users";

export const metadata: Metadata = { title: "Edit user" };

/** The address holds the username in encoded form, such as "name%40mail.com". */
function decode(text: string) {
  try {
    return decodeURIComponent(text);
  } catch {
    return "";
  }
}

export default async function EditUserPage({ params }: { params: Promise<{ username: string }> }) {
  await requireAccess("users");
  const user = await getUser(decode((await params).username));
  if (!user) notFound();

  return (
    <div className="max-w-2xl">
      <BackLink href="/admin/users">All users</BackLink>
      <h1 className="mb-6 text-2xl font-bold break-words text-navy">{user.username}</h1>
      <div className="space-y-8">
        <UserForm user={user} />
        {user.isMain ? null : <PasswordForm username={user.username} />}
      </div>
    </div>
  );
}
