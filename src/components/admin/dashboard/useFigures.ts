"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Dashboard } from "@/lib/analytics/dashboard";

const refreshEvery = 60_000;

/**
 * Keeps the figures current: loads them when the period or a filter changes,
 * every minute while the page is in view, and on request.
 */
export function useFigures(initial: Dashboard) {
  const query = useSearchParams().toString();
  const [shown, setShown] = useState({ data: initial, query });
  const [problem, setProblem] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const current = useRef<AbortController>(undefined);
  const loadedAt = useRef(0);

  const load = useCallback(async () => {
    current.current?.abort();
    const request = new AbortController();
    current.current = request;
    const timer = setTimeout(() => request.abort("slow"), 20_000);

    setIsLoading(true);
    try {
      const response = await fetch(`/admin/figures?${query}`, { signal: request.signal });
      if (response.status === 401) setProblem("You are signed out. Sign in again in another tab, then try again.");
      else if (response.status === 403) setProblem("Your account may no longer open the dashboard.");
      else if (!response.ok) setProblem("The server could not read the figures.");
      else {
        const data = (await response.json()) as Dashboard;
        setShown({ data, query });
        setProblem("");
        loadedAt.current = Date.now();
      }
    } catch {
      // Another choice was made, so this answer no longer matters.
      if (request.signal.aborted && request.signal.reason !== "slow") return;
      setProblem("The server did not answer. Check your internet connection.");
    } finally {
      clearTimeout(timer);
      if (current.current === request) setIsLoading(false);
    }
  }, [query]);

  // After a new choice. The first figures came with the page.
  const isOutdated = shown.query !== query;
  useEffect(() => {
    if (!isOutdated) return;
    const timer = setTimeout(load);
    return () => {
      clearTimeout(timer);
      current.current?.abort();
    };
  }, [isOutdated, load]);

  useEffect(() => {
    loadedAt.current ||= Date.now();
    const refresh = () => {
      if (document.visibilityState === "visible" && Date.now() - loadedAt.current >= refreshEvery - 1000) void load();
    };
    const timer = setInterval(refresh, refreshEvery);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  return { data: shown.data, isOutdated, isLoading, problem, refresh: load };
}
