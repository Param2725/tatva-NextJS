"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { buttons, inputClass } from "@/components/admin/styles";
import type { ActionResult } from "@/lib/admin/action";

type Props = {
  name: string;
  warning?: string;
  /** Deletes the item. Receives the name as typed, which the server checks again. */
  onDelete: (typedName: string) => Promise<ActionResult>;
  /** Receives a message once the item has been deleted. */
  onClose: (message?: string) => void;
};

/** Asks for the name to be typed, because deleting cannot be undone. */
export function DeleteDialog({
  name,
  warning = "Its text will be gone for good. This cannot be undone.",
  onDelete,
  onClose,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => ref.current?.showModal(), []);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await onDelete(typed).catch(() => null);
      if (result?.ok) onClose(`${name} was deleted.`);
      else setError(result?.message ?? "Nothing was deleted. Check your internet connection.");
    });
  }

  return (
    <dialog
      ref={ref}
      onClose={() => onClose()}
      aria-labelledby="delete-title"
      className="m-auto w-[min(28rem,calc(100%-2rem))] overscroll-contain rounded-2xl bg-white p-6 shadow-2xl backdrop:bg-navy/50"
    >
      <form onSubmit={handleSubmit}>
        <h2 id="delete-title" className="mb-2 text-lg font-bold break-words text-navy">
          Delete {name}?
        </h2>
        <p className="mb-5 text-sm leading-relaxed text-gray-700">{warning}</p>
        <label htmlFor="delete-name" className="mb-1.5 block text-sm text-gray-800">
          Type <strong className="break-words select-all">{name}</strong> to confirm
        </label>
        <input
          id="delete-name"
          name="typed-name"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          className={inputClass}
        />
        {error ? (
          <p role="alert" className="mt-3 text-sm text-red-800">
            {error}
          </p>
        ) : null}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={() => onClose()} className={buttons.secondary}>
            Cancel
          </button>
          <button type="submit" disabled={isPending || typed.trim() !== name} className={buttons.danger}>
            {isPending ? "Deleting…" : "Delete for Good"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
