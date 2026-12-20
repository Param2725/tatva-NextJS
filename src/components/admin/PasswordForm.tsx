"use client";

import { useState, type FormEvent } from "react";
import { changeOwnPassword } from "@/app/admin/(panel)/account/actions";
import { setUserPassword } from "@/app/admin/(panel)/users/actions";
import { Part } from "@/components/admin/editor/EditorFrame";
import { IssuesContext } from "@/components/admin/editor/fields";
import { FormFooter } from "@/components/admin/FormFooter";
import { PasswordField } from "@/components/admin/PasswordField";
import { useUnsavedChanges } from "@/components/admin/UnsavedChanges";
import { useSubmit } from "@/components/admin/useSubmit";

/** Changes your own password, or sets one for someone else when `username` is given. */
export function PasswordForm({ username }: { username?: string }) {
  const { formRef, issues, notice, isPending, submit } = useSubmit();
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  useUnsavedChanges(Boolean(current || password), () => {});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    submit(
      () => (username ? setUserPassword(username, password) : changeOwnPassword({ current, password })),
      () => {
        setCurrent("");
        setPassword("");
        return username
          ? `Password changed. ${username} has to sign in again with the new one.`
          : "Password changed. Your other devices have to sign in again.";
      },
    );
  }

  return (
    <IssuesContext value={issues}>
      <form ref={formRef} onSubmit={handleSubmit} noValidate>
        <Part title={username ? "Set a new password" : "Change password"}>
          {username ? null : (
            <PasswordField
              label="Current password"
              path="current"
              value={current}
              onChange={setCurrent}
              autoComplete="current-password"
            />
          )}
          <PasswordField
            label="New password"
            hint={
              username
                ? "At least 12 characters. They are signed out everywhere, so pass the new password on to them."
                : "At least 12 characters."
            }
            path="password"
            value={password}
            onChange={setPassword}
          />
          <FormFooter label="Change Password" isPending={isPending} notice={notice} />
        </Part>
      </form>
    </IssuesContext>
  );
}
