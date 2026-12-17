"use client";

import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";
import { deleteService } from "@/app/admin/(panel)/services/actions";
import { buttons, inputClass } from "@/components/admin/styles";
import type { ServiceRow } from "@/lib/admin/services";

type Props = {
  service: ServiceRow;
  /** Receives a message once the service has been deleted. */
  onClose: (message?: string) => void;
};

/** Asks for the service name to be typed, because deleting cannot be undone. */
export function DeleteServiceDialog({ service, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  useEffect(() => ref.current?.showModal(), []);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      const result = await deleteService(service.id, typed).catch(() => null);
      if (result?.ok) onClose(`${service.name} was deleted.`);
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
          Delete {service.name}?
        </h2>
        <p className="mb-5 text-sm leading-relaxed text-gray-700">
          Its page text will be gone for good. This cannot be undone. Enquiries about this service are kept.
        </p>
        <label htmlFor="delete-name" className="mb-1.5 block text-sm text-gray-800">
          Type <strong className="select-all">{service.name}</strong> to confirm
        </label>
        <input
          id="delete-name"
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
          <button type="submit" disabled={isPending || typed.trim() !== service.name} className={buttons.danger}>
            {isPending ? "Deleting…" : "Delete for Good"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
