"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { number } from "@/lib/analytics/format";
import { Panel } from "@/components/admin/dashboard/Panel";
import type { Row } from "@/lib/analytics/dashboard";

const shortLength = 6;

type BreakdownProps = {
  title: string;
  note: string;
  rows: Row[];
  /** Second figure in each row. */
  second: { label: string; key: "views" | "clicks" };
  selected?: string;
  onSelect: (key: string) => void;
};

/** Names with their visitors, most first. Choosing one narrows the whole dashboard to it. */
export function Breakdown({ title, note, rows, second, selected, onSelect }: BreakdownProps) {
  const [showsAll, setShowsAll] = useState(false);
  const most = rows[0]?.visitors ?? 1;
  const figures = "w-16 shrink-0 text-right text-sm tabular-nums";

  return (
    <Panel title={title} note={note}>
      {rows.length ? (
        <>
          <div className="flex justify-end gap-3 pb-1 text-[13px] font-semibold text-gray-700" aria-hidden>
            <span className="w-16 text-right">Visitors</span>
            <span className="w-16 text-right">{second.label}</span>
          </div>
          <ul className="-mx-2">
            {(showsAll ? rows : rows.slice(0, shortLength)).map((row) => (
              <li key={row.key}>
                <button
                  type="button"
                  aria-pressed={row.key === selected}
                  onClick={() => onSelect(row.key)}
                  className="block w-full rounded-lg px-2 py-2 text-left transition-colors duration-150 hover:bg-gray-100 aria-pressed:bg-blue/10"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="min-w-0 flex-1 text-sm font-medium wrap-anywhere text-navy">
                      {row.name}
                      {row.key === selected ? <X size={14} className="ml-1.5 inline align-[-2px]" aria-hidden /> : null}
                    </span>
                    <span className={`${figures} font-semibold text-gray-900`}>
                      {number(row.visitors)}
                      <span className="sr-only"> visitors, </span>
                    </span>
                    <span className={`${figures} text-gray-700`}>
                      {number(row[second.key])}
                      <span className="sr-only"> {second.label}</span>
                    </span>
                  </span>
                  <span
                    className="mt-1.5 block h-1 rounded-r-full bg-blue"
                    style={{ width: `${Math.max(1, (row.visitors / most) * 100)}%` }}
                    aria-hidden
                  />
                </button>
              </li>
            ))}
          </ul>
          {rows.length > shortLength ? (
            <button
              type="button"
              aria-expanded={showsAll}
              onClick={() => setShowsAll(!showsAll)}
              className="mt-2 -ml-2 rounded-lg px-2 py-2 text-sm font-semibold text-blue hover:bg-blue/10"
            >
              {showsAll ? "Show Fewer" : `Show All ${rows.length}`}
            </button>
          ) : null}
        </>
      ) : (
        <p className="py-6 text-sm text-gray-700">No visits in this period.</p>
      )}
    </Panel>
  );
}
