"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ReactNode } from "react";
import { FieldShell, useField } from "@/components/admin/editor/fields";
import { inputClass } from "@/components/admin/styles";

type Props = {
  label: string;
  path: string;
  value: string;
  onChange: (value: string) => void;
  hint?: ReactNode;
  /** Lets a password manager fill in the current password, or offer a new one. */
  autoComplete?: "current-password" | "new-password";
};

/** A password that can be shown while typing, so nobody has to type it twice. */
export function PasswordField({ label, path, value, onChange, hint, autoComplete = "new-password" }: Props) {
  const { issue, props } = useField(path, hint);
  const [isShown, setIsShown] = useState(false);
  const Icon = isShown ? EyeOff : Eye;

  return (
    <FieldShell id={props.id} label={label} hint={hint} issue={issue}>
      <div className="relative">
        <input
          {...props}
          type={isShown ? "text" : "password"}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          className={`${inputClass} pr-12`}
        />
        <button
          type="button"
          onClick={() => setIsShown(!isShown)}
          aria-label={`${isShown ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-gray-600 transition-colors hover:text-gray-900"
        >
          <Icon size={17} aria-hidden />
        </button>
      </div>
    </FieldShell>
  );
}
