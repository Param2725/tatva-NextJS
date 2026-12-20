"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { createUser, updateUser } from "@/app/admin/(panel)/users/actions";
import { Part } from "@/components/admin/editor/EditorFrame";
import { GroupIssue, IssuesContext, TextField } from "@/components/admin/editor/fields";
import { FormFooter } from "@/components/admin/FormFooter";
import { PasswordField } from "@/components/admin/PasswordField";
import { useUnsavedChanges } from "@/components/admin/UnsavedChanges";
import { useSubmit } from "@/components/admin/useSubmit";
import { sections, type Section } from "@/lib/admin/access";
import type { UserRow } from "@/lib/admin/users";

/** Adds a user, or changes the username and access of an existing one. */
export function UserForm({ user }: { user?: UserRow }) {
  const router = useRouter();
  const { formRef, issues, notice, isPending, submit } = useSubmit();
  const [username, setUsername] = useState(user?.username ?? "");
  const [password, setPassword] = useState("");
  const [access, setAccess] = useState<Section[]>(user?.access ?? []);
  const [saved, setSaved] = useState(() => JSON.stringify([username, password, access]));

  const now = JSON.stringify([username, password, access]);
  const isDirty = now !== saved;
  useUnsavedChanges(isDirty, () => {});

  /** Keeps the order of the list, so ticking a box off and on again is no change. */
  const toggle = (key: Section) =>
    setAccess(sections.map((section) => section.key).filter((other) => access.includes(other) !== (other === key)));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!user) return submit(() => createUser({ username, password, access }), () => router.push("/admin/users"));

    submit(
      () => updateUser(user.username, { username, access }),
      () => {
        setSaved(now);
        // This page's address holds the old username.
        if (username.trim().toLowerCase() !== user.username) router.push("/admin/users");
        router.refresh();
        return "Saved.";
      },
    );
  }

  return (
    <IssuesContext value={issues}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <Part title="Details">
          <TextField
            label="Username"
            hint="What this person types to sign in. Use letters, numbers, dots or hyphens, without spaces."
            path="username"
            value={username}
            onChange={setUsername}
            isPlain
          />
          {user ? null : (
            <PasswordField
              label="Password"
              hint="At least 12 characters. Pass it on to them yourself, because it cannot be looked up later. They can change it after signing in."
              path="password"
              value={password}
              onChange={setPassword}
            />
          )}
          {user?.isMain ? (
            <p className="text-sm text-gray-700">
              The main admin can open everything and manage users. Change the password in My Account.
            </p>
          ) : (
            <AccessChoice access={access} onToggle={toggle} />
          )}
          <FormFooter label={user ? "Save Changes" : "Add User"} isPending={isPending} isDisabled={Boolean(user) && !isDirty} notice={notice} />
        </Part>
      </form>
    </IssuesContext>
  );
}

function AccessChoice({ access, onToggle }: { access: Section[]; onToggle: (key: Section) => void }) {
  const id = useId();

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-gray-800">Can open</legend>
      <ul className="divide-y divide-gray-200 rounded-lg border border-gray-300">
        {sections.map(({ key, label, about }) => (
          <li key={key}>
            <label className="flex cursor-pointer items-start gap-3 px-3 py-3 transition-colors hover:bg-gray-50">
              <input
                type="checkbox"
                checked={access.includes(key)}
                onChange={() => onToggle(key)}
                aria-labelledby={`${id}-${key}`}
                aria-describedby={`${id}-${key}-about`}
                className="mt-0.5 size-4 shrink-0 accent-blue"
              />
              <span className="text-sm">
                <span id={`${id}-${key}`} className="block font-medium text-gray-900">
                  {label}
                </span>
                <span id={`${id}-${key}-about`} className="block text-gray-600">
                  {about}
                </span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-1.5">
        <GroupIssue path="access" />
      </div>
    </fieldset>
  );
}
