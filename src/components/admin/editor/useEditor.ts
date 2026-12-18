"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useUnsavedChanges } from "@/components/admin/UnsavedChanges";
import type { SaveResult } from "@/lib/admin/action";
import { takenAddress, type Issues } from "@/lib/admin/issues";
import type { ServiceStatus } from "@/lib/service-schema";

/** Reviews have no page of their own, so they have no address. */
type Fields = { slug?: string; status: ServiceStatus };
type Saved<F> = { version: string; form: F };
type Notice = { text: string; isConflict?: boolean };

/** Unsaved work is kept in the browser tab, in case the page is left by accident. */
const backup = {
  read<F>(key: string): Saved<F> | null {
    try {
      return JSON.parse(sessionStorage.getItem(key) ?? "null") as Saved<F> | null;
    } catch {
      return null;
    }
  },
  write<F>(key: string, value: Saved<F> | null) {
    try {
      if (value) sessionStorage.setItem(key, JSON.stringify(value));
      else sessionStorage.removeItem(key);
    } catch {
      // Storage can be full or blocked. The warning before leaving still works.
    }
  },
};

type Options<F> = {
  /** Empty for something new. */
  id: string | null;
  /** Time of the last save, as the database has it. */
  version: string;
  initial: F;
  /** Address of the list in the admin, such as "/admin/services". */
  base: string;
  /** What still needs attention before this can be saved. */
  check: (form: F) => Issues | undefined;
  send: (input: { id: string | null; version: string | null; form: F }) => Promise<SaveResult>;
  /** Runs before the first field with a message is focused. */
  onIssues?: (issues: Issues, form: F) => void;
};

/** What every editor in the admin does: checking, saving, conflicts, undo and unsaved changes. */
export function useEditor<F extends Fields>({ id, version, initial, base, check, send, onIssues }: Options<F>) {
  const router = useRouter();
  const [saved, setSaved] = useState<Saved<F>>({ version, form: initial });
  const [form, setForm] = useState(initial);
  const [view, setView] = useState<"edit" | "preview">("edit");
  // Messages appear only after a save was tried, and then follow what is typed.
  const [checkAs, setCheckAs] = useState<ServiceStatus>();
  const [takenSlug, setTakenSlug] = useState<string>();
  const [removed, setRemoved] = useState<{ name: string; form: F }>();
  const [notice, setNotice] = useState<Notice>();
  const [isPending, startTransition] = useTransition();

  const isDirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(saved.form), [form, saved.form]);
  const found = checkAs ? check({ ...form, status: checkAs }) : undefined;
  const issues: Issues = takenSlug !== undefined && takenSlug === form.slug ? { ...found, ...takenAddress } : (found ?? {});

  const backupKey = `tatva:${base}/${id ?? "new"}`;
  const clearBackup = () => backup.write(backupKey, null);
  useUnsavedChanges(isDirty, clearBackup);

  useEffect(() => {
    const left = backup.read<F>(backupKey);
    if (!left) return;
    const timer = setTimeout(() => {
      setForm(left.form);
      setSaved((current) => ({ ...current, version: left.version }));
      setNotice({ text: "Your unsaved changes from before are back." });
    });
    return () => clearTimeout(timer);
  }, [backupKey]);

  useEffect(() => {
    if (!isDirty) return;
    const timer = setTimeout(() => backup.write(backupKey, { version: saved.version, form }), 400);
    return () => clearTimeout(timer);
  }, [backupKey, form, isDirty, saved.version]);

  /** `removedName` names something that was taken away, so it can be offered back. */
  function change(changes: Partial<F>, removedName?: string) {
    setRemoved(removedName ? { name: removedName, form } : undefined);
    setForm((current) => ({ ...current, ...changes }));
  }

  function undoRemove() {
    if (removed) setForm(removed.form);
    setRemoved(undefined);
  }

  function showIssues(list: Issues) {
    setNotice(undefined);
    setView("edit");
    onIssues?.(list, form);
    // Wait for closed parts to open.
    setTimeout(() => document.querySelector<HTMLElement>("main [aria-invalid=true], main [data-issue]")?.focus(), 50);
  }

  function save(status: ServiceStatus, overwrite = false) {
    const sent = { ...form, status };
    const list = check(sent);
    setCheckAs(status);
    if (list) return showIssues(list);

    startTransition(async () => {
      // Rejects when the connection is lost.
      const result = await send({ id, version: overwrite ? null : saved.version, form: sent }).catch(() => null);

      if (!result?.ok) {
        if (result?.issues?.slug) setTakenSlug(form.slug);
        if (result?.issues) showIssues(result.issues);
        // A taken address has its own message beside the field.
        if (result?.issues?.slug) return;
        setNotice({
          text: result?.message ?? "Nothing was saved. Check your internet connection, then try again.",
          isConflict: result?.isConflict,
        });
        return;
      }
      setSaved({ version: result.version, form: sent });
      // Keep anything typed while this was being saved.
      setForm((current) => ({ ...current, status }));
      setCheckAs(undefined);
      setRemoved(undefined);
      setNotice(undefined);
      clearBackup();
      if (!id) router.replace(`${base}/${result.id}`);
    });
  }

  function discard() {
    if (!window.confirm("Throw away your unsaved changes?")) return;
    clearBackup();
    // The version may be an old one after changes were brought back, so load the page again.
    window.setTimeout(() => window.location.reload());
    setForm(saved.form);
  }

  return { form, saved, view, setView, issues, removed, undoRemove, notice, isPending, isDirty, change, save, discard };
}

export type Editor = Omit<ReturnType<typeof useEditor<Fields>>, "change" | "form" | "removed"> & {
  removed?: { name: string };
};
