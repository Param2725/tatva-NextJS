"use client";

import { useActionState, useState } from "react";
import { login } from "@/app/admin/login/actions";
import { buttons, inputClass } from "@/components/admin/styles";

export function LoginForm() {
  const [error, submit, isPending] = useActionState(login, "");
  // Kept here, so a wrong password does not clear the username.
  const [username, setUsername] = useState("");

  return (
    <form action={submit} className="space-y-5">
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-semibold text-gray-800">
          Username
        </label>
        <input
          id="username"
          name="username"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-semibold text-gray-800">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={inputClass}
        />
      </div>
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={isPending} className={`${buttons.primary} w-full py-2.5`}>
        {isPending ? "Signing In…" : "Sign In"}
      </button>
    </form>
  );
}
