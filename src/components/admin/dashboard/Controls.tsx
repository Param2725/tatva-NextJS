"use client";

import { X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { buttons, inputClass } from "@/components/admin/styles";
import type { Dashboard } from "@/lib/analytics/dashboard";
import { filterNames, type Filters } from "@/lib/analytics/filters";
import { ranges } from "@/lib/analytics/period";

/** Changes the address, which makes the dashboard load the new figures. Empty values are taken out. */
export function choose(values: Record<string, string>) {
  const params = new URLSearchParams(window.location.search);
  for (const [name, value] of Object.entries(values)) {
    if (value) params.set(name, value);
    else params.delete(name);
  }
  window.history.pushState(null, "", params.size ? `?${params}` : window.location.pathname);
}

const choiceClass =
  "rounded-lg px-2.5 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 aria-pressed:bg-navy aria-pressed:text-white sm:px-3";

type RangePickerProps = { range: string; period: Dashboard["period"]; today: string };

/** Today, the last 7, 30 or 90 days, or any two dates. */
export function RangePicker({ range, period, today }: RangePickerProps) {
  const [isPicking, setIsPicking] = useState(false);
  const isOpen = isPicking || range === "custom";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    choose({ range: "custom", from: String(form.get("from")), to: String(form.get("to")) });
    setIsPicking(false);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <div role="group" aria-label="Period" className="flex flex-wrap gap-0.5 sm:gap-1">
        {ranges.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={!isPicking && range === value}
            onClick={() => {
              setIsPicking(false);
              choose({ range: value === "30" ? "" : value, from: "", to: "" });
            }}
            className={choiceClass}
          >
            {label}
          </button>
        ))}
        <button type="button" aria-pressed={isOpen} aria-expanded={isOpen} onClick={() => setIsPicking(true)} className={choiceClass}>
          Custom
        </button>
      </div>

      {isOpen ? (
        <form
          // New dates in the address also replace what is in the fields.
          key={`${period.firstDay} ${period.lastDay}`}
          onSubmit={handleSubmit}
          className="grid w-full grid-cols-2 gap-2 text-sm text-gray-700 sm:flex sm:w-auto sm:items-center"
        >
          {[
            { name: "from", label: "From", day: period.firstDay },
            { name: "to", label: "To", day: period.lastDay },
          ].map(({ name, label, day }) => (
            <label key={name} className="min-w-0 sm:flex sm:items-center sm:gap-2">
              {label}
              <input name={name} type="date" required max={today} defaultValue={day} autoComplete="off" className={inputClass} />
            </label>
          ))}
          <button type="submit" className={`${buttons.primary} col-span-2`}>
            Apply
          </button>
        </form>
      ) : null}
    </div>
  );
}

const filterTitles = { service: "Service", source: "Source", page: "Page", city: "City", device: "Device" };

type FilterBarProps = { filters: Filters; labels: Filters };

/** The chosen filters. It stays in view, because rows far down the page add to it. */
export function FilterBar({ filters, labels }: FilterBarProps) {
  const chosen = filterNames.filter((name) => filters[name]);
  if (!chosen.length) return null;

  return (
    <div
      data-filter-bar
      className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-2.5 text-sm sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10"
    >
      <span className="text-gray-700">Only visits with</span>
      {chosen.map((name) => {
        const label = labels[name] ?? filters[name];
        return (
          <button
            key={name}
            type="button"
            onClick={() => choose({ [name]: "" })}
            aria-label={`Remove the filter ${filterTitles[name]}: ${label}`}
            className="inline-flex max-w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-left text-gray-800 transition-colors hover:bg-gray-100"
          >
            <span className="min-w-0 truncate">
              {filterTitles[name]}: <span className="font-semibold text-navy">{label}</span>
            </span>
            <X size={15} className="shrink-0" aria-hidden />
          </button>
        );
      })}
      {chosen.length > 1 ? (
        <button
          type="button"
          onClick={() => choose(Object.fromEntries(chosen.map((name) => [name, ""])))}
          className="rounded-lg px-3 py-1.5 font-semibold text-blue hover:bg-blue/10"
        >
          Clear All
        </button>
      ) : null}
    </div>
  );
}

