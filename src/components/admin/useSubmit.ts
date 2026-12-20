import { useEffect, useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/lib/admin/action";
import type { Issues } from "@/lib/admin/issues";

/** Sends a short form, shows the answer, and moves to the first field that needs attention. */
export function useSubmit() {
  const formRef = useRef<HTMLFormElement>(null);
  const [issues, setIssues] = useState<Issues>({});
  const [notice, setNotice] = useState<{ text: string; isError?: boolean }>();
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (Object.keys(issues).length === 0) return;
    formRef.current?.querySelector<HTMLElement>("[aria-invalid=true], [data-issue]")?.focus();
  }, [issues]);

  function submit(action: () => Promise<ActionResult>, onSuccess: () => string | void) {
    startTransition(async () => {
      // Rejects when the connection is lost.
      const result = await action().catch(() => null);
      setIssues((result && !result.ok && result.issues) || {});
      if (result?.ok) {
        const text = onSuccess();
        setNotice(text ? { text } : undefined);
      } else {
        setNotice({
          text: result?.message ?? "Nothing was saved. Check your internet connection, then try again.",
          isError: true,
        });
      }
    });
  }

  return { formRef, issues, notice, isPending, submit };
}
