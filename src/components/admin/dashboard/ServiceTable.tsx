"use client";

import { ArrowDown, ArrowUp, X } from "lucide-react";
import { useState } from "react";
import { number, percent } from "@/lib/analytics/format";
import { Panel } from "@/components/admin/dashboard/Panel";
import type { ServiceRow } from "@/lib/analytics/dashboard";

const rate = ({ clickers, measured }: ServiceRow) => (measured ? clickers / measured : -1);

const columns = [
  { key: "views", label: "Page views", short: "Views", value: (row: ServiceRow) => row.views },
  { key: "clicks", label: "WhatsApp clicks", short: "Clicks", value: (row: ServiceRow) => row.clicks },
  { key: "rate", label: "Click rate", short: "Rate", value: rate },
] as const;

type Sort = { key: (typeof columns)[number]["key"]; isRising: boolean };
type ServiceTableProps = { rows: ServiceRow[]; selected?: string; onSelect: (key: string) => void };

/** Which services draw interest, and which lead to an enquiry. */
export function ServiceTable({ rows, selected, onSelect }: ServiceTableProps) {
  const [sort, setSort] = useState<Sort>({ key: "views", isRising: false });
  const value = columns.find(({ key }) => key === sort.key)?.value ?? rate;
  const sorted = rows.toSorted((a, b) => (sort.isRising ? value(a) - value(b) : value(b) - value(a)));
  const most = Math.max(1, ...rows.map(({ views }) => views));

  return (
    <Panel
      title="Services"
      note="WhatsApp clicks count the service chosen in the form. The click rate is the share of people who read a service’s page and then asked about it."
    >
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-300 text-gray-700">
            <th scope="col" className="pb-2 text-left font-semibold">
              Service
            </th>
            {columns.map(({ key, label, short }) => {
              const isSorted = sort.key === key;
              const Icon = sort.isRising ? ArrowUp : ArrowDown;
              return (
                <th
                  key={key}
                  scope="col"
                  aria-sort={isSorted ? (sort.isRising ? "ascending" : "descending") : "none"}
                  className="w-16 pb-2 sm:w-36"
                >
                  <button
                    type="button"
                    aria-label={`Sort by ${label.toLowerCase()}`}
                    onClick={() => setSort({ key, isRising: isSorted && !sort.isRising })}
                    className="ml-auto flex min-h-8 items-center gap-1 rounded font-semibold hover:text-navy"
                  >
                    {isSorted ? <Icon size={14} aria-hidden /> : null}
                    <span className="sm:hidden">{short}</span>
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {sorted.map((row) => (
            <tr key={row.key} className={row.key === selected ? "bg-blue/10" : "hover:bg-gray-50"}>
              <th scope="row" className="py-1 text-left font-medium">
                <button
                  type="button"
                  aria-pressed={row.key === selected}
                  onClick={() => onSelect(row.key)}
                  className="w-full rounded py-1.5 pr-2 text-left text-navy hover:underline"
                >
                  {row.name}
                  {row.key === selected ? <X size={14} className="ml-1.5 inline align-[-2px]" aria-hidden /> : null}
                  <span className="mt-1.5 block h-1 max-w-72" aria-hidden>
                    <span className="block h-full rounded-r-full bg-blue" style={{ width: `${(row.views / most) * 100}%` }} />
                  </span>
                </button>
              </th>
              <td className="text-right text-gray-900 tabular-nums">{number(row.views)}</td>
              <td className="text-right text-gray-900 tabular-nums">{number(row.clicks)}</td>
              <td className="text-right text-gray-900 tabular-nums">{percent(row.clickers, row.measured)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
