"use client";

import { buttons } from "@/components/admin/styles";

export default function AdminError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="max-w-xl">
      <h1 className="mb-2 text-2xl font-bold text-navy">This page could not load</h1>
      <p className="mb-5 text-gray-700">
        The database may be unreachable. Try again in a moment. If it keeps happening, tell whoever looks after the
        website.
      </p>
      <button type="button" onClick={reset} className={buttons.primary}>
        Try Again
      </button>
    </div>
  );
}
