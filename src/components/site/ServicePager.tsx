"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAutoplay } from "@/lib/use-autoplay";

const arrowClass =
  "flex size-12 items-center justify-center rounded-xl border border-black/5 bg-white text-navy shadow-md transition duration-200 hover:-translate-y-1 hover:text-orange hover:shadow-lg disabled:pointer-events-none disabled:bg-slate-200 disabled:text-slate-400 disabled:opacity-50 disabled:shadow-none";

/**
 * Shows one page of cards at a time. Every page stays in the HTML, so search
 * engines can follow the links on pages that are not showing.
 */
export function ServicePager({ pages }: { pages: ReactNode[] }) {
  const [current, setCurrent] = useState(0);
  const pauseProps = useAutoplay(() => setCurrent((index) => (index + 1) % pages.length), 5000, current);

  if (pages.length < 2) return pages;

  return (
    <div {...pauseProps}>
      {pages.map((page, index) => (
        <div key={index} hidden={index !== current}>
          {page}
        </div>
      ))}
      <div className="mt-14 flex items-center justify-center gap-6">
        <button
          type="button"
          onClick={() => setCurrent(current - 1)}
          disabled={current === 0}
          aria-label="Previous services"
          className={arrowClass}
        >
          <ChevronLeft size={24} aria-hidden />
        </button>
        <div className="flex gap-2">
          {pages.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrent(index)}
              aria-label={`Show services, page ${index + 1}`}
              aria-current={index === current}
              className={`relative h-2.5 rounded-full transition-[width,background-color] duration-300 after:absolute after:-inset-x-1 after:-inset-y-3 ${
                index === current ? "w-8 bg-orange" : "w-2.5 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setCurrent(current + 1)}
          disabled={current === pages.length - 1}
          aria-label="Next services"
          className={arrowClass}
        >
          <ChevronRight size={24} aria-hidden />
        </button>
      </div>
    </div>
  );
}
