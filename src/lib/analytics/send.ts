import type { Activity } from "@/lib/analytics/record";

/** Tells the dashboard about a page view or a WhatsApp click. A failure never disturbs the visitor. */
export function sendActivity(activity: Omit<Activity, "isTouch" | "isAutomated">) {
  const body = JSON.stringify({ ...activity, isTouch: navigator.maxTouchPoints > 1, isAutomated: navigator.webdriver === true });
  try {
    // A beacon still arrives when the visitor leaves the page at once.
    if (navigator.sendBeacon?.("/api/activity", new Blob([body], { type: "application/json" }))) return;
  } catch {
    // Some privacy tools block beacons.
  }
  fetch("/api/activity", { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(
    () => undefined,
  );
}
