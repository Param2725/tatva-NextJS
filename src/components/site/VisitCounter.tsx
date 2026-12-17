"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { sendActivity } from "@/lib/analytics/send";

/** Counts each page that a visitor opens. Shows nothing. */
export function VisitCounter() {
  const page = usePathname();
  const previous = useRef<string>(undefined);

  useEffect(() => {
    if (previous.current === page) return;

    const count = () => {
      const referrer = previous.current ? `${window.location.origin}${previous.current}` : document.referrer;
      previous.current = page;
      sendActivity({ event: "view", page, referrer, search: window.location.search });
    };

    // Browsers may load a page before the visitor decides to open it.
    if (!("prerendering" in document && document.prerendering)) return count();
    document.addEventListener("prerenderingchange", count, { once: true });
    return () => document.removeEventListener("prerenderingchange", count);
  }, [page]);

  return null;
}
