"use client";

import { useState, useTransition } from "react";
import { deleteUser, setUserBlocked } from "@/app/admin/(panel)/users/actions";
import { DeleteDialog } from "@/components/admin/DeleteDialog";
import { RowButton } from "@/components/admin/RowButton";
import { AdminLink } from "@/components/admin/UnsavedChanges";
import { sections } from "@/lib/admin/access";
import type { UserRow } from "@/lib/admin/users";

type Notice = { text: string; isError?: boolean; undo?: () => void };

const accessText = ({ isMain, access }: UserRow) =>
  isMain
    ? "Main admin: opens everything and manages users"
    : `Can open: ${sections
        .filter(({ key }) => access.includes(key))
        .map(({ label }) => label)
        .join(", ")}`;

/** Everyone with an account. Only the main admin sees this. */
export function UserList({ users }: { users: UserRow[] }) {
  const [isPending, startTransition] = useTransition();
  const [notice, setNotice] = useState<Notice>();
  const [toDelete, setToDelete] = useState<string>();

  function setBlocked(username: string, isBlocked: boolean, canUndo = true) {
    startTransition(async () => {
      // Rejects when the connection is lost.
      const result = await setUserBlocked(username, isBlocked).catch(() => null);
      if (!result?.ok) {
        setNotice({ text: result?.message ?? "Nothing was saved. Check your internet connection.", isError: true });
        return;
      }
      setNotice({
        text: isBlocked ? `${username} is signed out and can no longer sign in.` : `${username} can sign in again.`,
        undo: canUndo ? () => setBlocked(username, !isBlocked, false) : undefined,
      });
    });
  }

  return (
    <>
      <div aria-live="polite" className="mb-3 min-h-5 text-sm">
        {notice ? (
          <p className={notice.isError ? "text-red-800" : "text-gray-800"}>
            {notice.text}{" "}
            {notice.undo ? (
              <button type="button" onClick={notice.undo} disabled={isPending} className="font-semibold text-blue underline">
                Undo
              </button>
            ) : null}
          </p>
        ) : users.length === 1 ? (
          <p className="text-gray-600">Only you can sign in. Add a user to give someone else access.</p>
        ) : null}
      </div>

      <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white" aria-busy={isPending}>
        {users.map((user) => {
          const { username, isMain, isBlocked } = user;
          return (
            <li key={username} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 md:flex-nowrap">
              <div className="w-full min-w-0 md:w-auto md:flex-1">
                <AdminLink
                  href={`/admin/users/${encodeURIComponent(username)}`}
                  className="font-semibold break-words text-navy hover:underline"
                >
                  {username}
                </AdminLink>
                <p className="text-sm text-gray-600">{accessText(user)}</p>
              </div>
              <p className="flex shrink-0 items-center gap-2 text-sm font-medium text-gray-800 md:w-24">
                <span className={`size-2 rounded-full ${isBlocked ? "bg-gray-400" : "bg-green-600"}`} aria-hidden />
                {isBlocked ? "Blocked" : "Active"}
              </p>
              <div className="ml-auto flex shrink-0 justify-end md:w-44">
                {isMain ? null : (
                  <>
                    <RowButton
                      label={isBlocked ? "Unblock" : "Block"}
                      name={username}
                      isPending={isPending}
                      onClick={() => setBlocked(username, !isBlocked)}
                    />
                    <RowButton label="Delete…" name={username} isPending={isPending} isDanger onClick={() => setToDelete(username)} />
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      {toDelete ? (
        <DeleteDialog
          name={toDelete}
          warning="They are signed out at once and their account is gone for good. The blogs and changes they made stay. This cannot be undone."
          onDelete={(typedName) => deleteUser(toDelete, typedName)}
          onClose={(text) => {
            setToDelete(undefined);
            if (text) setNotice({ text });
          }}
        />
      ) : null}
    </>
  );
}
