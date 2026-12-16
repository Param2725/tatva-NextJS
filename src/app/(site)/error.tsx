"use client";

import { buttonClass } from "@/components/site/Button";
import { site } from "@/lib/site";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="shell band">
      <h1 className="text-title text-navy">This page could not load</h1>
      <p className="mt-4 max-w-[58ch] text-lg text-slate">
        Try again in a moment. If you need help now, call us on {site.phone.display}.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <button type="button" onClick={reset} className={buttonClass()}>
          Try again
        </button>
        <a href={site.phone.href} className={buttonClass("onLight")}>
          Call us
        </a>
      </div>
    </div>
  );
}
