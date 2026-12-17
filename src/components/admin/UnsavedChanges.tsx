"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useRef, type ComponentProps, type ReactNode, type RefObject } from "react";

/** Set while a form has unsaved changes. Calling it throws them away. */
type Discard = (() => void) | null;

const UnsavedChangesContext = createContext<RefObject<Discard> | null>(null);

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  return <UnsavedChangesContext value={useRef<Discard>(null)}>{children}</UnsavedChangesContext>;
}

/** Warns before leaving while `isDirty`, both inside the admin and when closing the tab. */
export function useUnsavedChanges(isDirty: boolean, discard: () => void) {
  const discardRef = useContext(UnsavedChangesContext);

  useEffect(() => {
    if (!isDirty || !discardRef) return;
    discardRef.current = discard;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => {
      discardRef.current = null;
      window.removeEventListener("beforeunload", warn);
    };
  });
}

/** A link that asks first if there are unsaved changes. */
export function AdminLink(props: ComponentProps<typeof Link>) {
  const discardRef = useContext(UnsavedChangesContext);

  return (
    <Link
      {...props}
      onNavigate={(event) => {
        const discard = discardRef?.current;
        if (!discard) return;
        if (window.confirm("Leave without saving? Your changes will be lost.")) discard();
        else event.preventDefault();
      }}
    />
  );
}
