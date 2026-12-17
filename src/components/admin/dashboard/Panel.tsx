import { useId, type ReactNode } from "react";

type PanelProps = { title: string; note?: string; action?: ReactNode; className?: string; children: ReactNode };

/** A white box with a heading. Every part of the dashboard sits in one. */
export function Panel({ title, note, action, className = "", children }: PanelProps) {
  const id = useId();

  return (
    <section aria-labelledby={id} className={`min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5 ${className}`}>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 id={id} className="text-lg font-bold text-navy">
            {title}
          </h2>
          {note ? <p className="max-w-prose text-sm text-gray-600">{note}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
