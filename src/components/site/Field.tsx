import type { ComponentProps, ReactNode } from "react";

export const controlClass =
  "mt-1.5 block min-h-12 w-full rounded-md border border-slate/55 bg-white px-3.5 py-2.5 text-ink placeholder:text-slate/80";

export function Field({ label, htmlFor, children }: { label: ReactNode; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="font-medium text-ink">
        {label}
      </label>
      {children}
    </div>
  );
}

type ContactField = "name" | "email" | "phone";

const contactFields: Record<ContactField, { label: string } & ComponentProps<"input">> = {
  name: { label: "Your name", type: "text", autoComplete: "name" },
  phone: {
    label: "Phone number",
    type: "tel",
    autoComplete: "tel",
    inputMode: "tel",
    pattern: "[+0-9 \\(\\)\\-]{10,18}",
    title: "Enter at least 10 digits",
  },
  email: { label: "Email", type: "email", autoComplete: "email", spellCheck: false },
};

/** Name, phone or email, with the right keyboard and autofill on every form. */
export function ContactInput({ field, idPrefix }: { field: ContactField; idPrefix: string }) {
  const { label, ...input } = contactFields[field];
  const id = `${idPrefix}-${field}`;

  return (
    <Field label={label} htmlFor={id}>
      <input id={id} name={field} required className={controlClass} {...input} />
    </Field>
  );
}
