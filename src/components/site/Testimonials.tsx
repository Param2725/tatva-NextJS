"use client";

import { ChevronLeft, ChevronRight, Quote, Star, X } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { SectionHeading } from "@/components/site/SectionHeading";
import testimonials from "@/content/testimonials.json";
import { useAutoplay } from "@/lib/use-autoplay";

type Testimonial = (typeof testimonials)[number];

const previewLength = 180;

function preview(text: string) {
  return text.length <= previewLength ? text : `${text.slice(0, previewLength).trim()}…`;
}

function subscribeToResize(onChange: () => void) {
  window.addEventListener("resize", onChange);
  return () => window.removeEventListener("resize", onChange);
}

/** Cards showing at once. Matches the widths set in the card's classes. */
function useCardsPerView() {
  return useSyncExternalStore(
    subscribeToResize,
    () => (window.innerWidth < 640 ? 1 : window.innerWidth < 1024 ? 2 : 3),
    () => 3,
  );
}

function Stars({ count }: { count: number }) {
  return (
    <span className="flex gap-0.5" role="img" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: count }, (_, index) => (
        <Star key={index} size={14} className="fill-[#f59e0b] text-[#f59e0b]" aria-hidden />
      ))}
    </span>
  );
}

function Initials({ item, className }: { item: Testimonial; className: string }) {
  return (
    <span
      aria-hidden
      style={{ backgroundImage: `linear-gradient(135deg, ${item.color}, #48cae4)` }}
      className={`flex shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white ${className}`}
    >
      {item.initials}
    </span>
  );
}

const byline = (item: Testimonial) => [item.name && item.role, item.company].filter(Boolean).join(", ");

const arrowClass =
  "flex size-11 items-center justify-center rounded-full bg-white text-navy shadow-md transition-colors hover:bg-navy hover:text-white";

export function Testimonials() {
  const perView = useCardsPerView();
  const lastIndex = Math.max(0, testimonials.length - perView);
  const [index, setIndex] = useState(0);
  const current = Math.min(index, lastIndex);
  const [selected, setSelected] = useState<Testimonial>();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const next = () => setIndex(current >= lastIndex ? 0 : current + 1);
  const previous = () => setIndex(current <= 0 ? lastIndex : current - 1);
  const pauseProps = useAutoplay(
    () => {
      if (!dialogRef.current?.open) next();
    },
    4000,
    current,
  );

  function open(item: Testimonial) {
    setSelected(item);
    dialogRef.current?.showModal();
  }

  return (
    <section id="testimonials" className="bg-ice py-20">
      <div className="shell">
        <SectionHeading
          title="What Our Clients Say"
          intro="Real feedback from real founders who've built their businesses with our support."
          width={520}
        />

        <div {...pauseProps}>
          <div className="overflow-hidden">
            <ul
              className="flex gap-6 py-1 transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(calc((100% + 24px) / ${perView} * -${current}))` }}
            >
              {testimonials.map((item, itemIndex) => (
                <li
                  key={item.company}
                  inert={itemIndex < current || itemIndex >= current + perView}
                  className="flex min-h-[380px] w-full shrink-0 flex-col rounded-2xl border-[1.5px] border-[#e2f4fb] bg-white p-6 shadow-[0_4px_14px_rgba(0,0,0,0.03)] transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:w-[calc(50%-12px)] sm:p-8 lg:w-[calc((100%-48px)/3)]"
                >
                  <div className="mb-5 flex items-start justify-between">
                    <Quote size={28} style={{ color: item.color }} className="opacity-20" aria-hidden />
                    <Stars count={item.rating} />
                  </div>
                  <blockquote className="flex-1 text-[14px] leading-[1.7] text-gray-700 italic">
                    &ldquo;{preview(item.text)}&rdquo;{" "}
                    <button
                      type="button"
                      onClick={() => open(item)}
                      aria-label={`Read more: the full letter from ${item.company}`}
                      style={{ color: item.color }}
                      className="relative font-semibold not-italic after:absolute after:-inset-x-2 after:-inset-y-2.5 hover:underline"
                    >
                      Read more
                    </button>
                  </blockquote>
                  <div className="mt-auto flex items-center gap-3 border-t border-gray-100 pt-5">
                    <Initials item={item} className="size-11 shadow-sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-navy">{item.name || item.role}</p>
                      <p className="truncate text-xs font-medium text-gray-500">{byline(item)}</p>
                      <p style={{ color: item.color }} className="mt-1 text-[10px] font-bold tracking-[0.5px] uppercase">
                        {item.service}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-10 flex items-center justify-center gap-4">
            <button type="button" onClick={previous} aria-label="Previous testimonial" className={arrowClass}>
              <ChevronLeft size={20} aria-hidden />
            </button>
            <div className="flex gap-2">
              {Array.from({ length: lastIndex + 1 }, (_, dot) => (
                <button
                  key={dot}
                  type="button"
                  onClick={() => setIndex(dot)}
                  aria-label={`Show testimonial ${dot + 1}`}
                  aria-current={dot === current}
                  className={`relative h-2.5 rounded-full transition-[width,background-color] duration-300 after:absolute after:-inset-x-1 after:-inset-y-3 ${
                    dot === current ? "w-8 bg-orange" : "w-2.5 bg-blue-200 hover:bg-blue-300"
                  }`}
                />
              ))}
            </div>
            <button type="button" onClick={next} aria-label="Next testimonial" className={arrowClass}>
              <ChevronRight size={20} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="letter-heading"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl backdrop:bg-navy/40 backdrop:backdrop-blur-xs"
      >
        {selected ? (
          <>
            <div className="flex items-center justify-between border-b border-gray-100 bg-slate-50 p-5 sm:p-6">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <Initials item={selected} className="size-10 shadow-md sm:size-12" />
                <div className="min-w-0">
                  <h3 id="letter-heading" className="text-base font-bold wrap-break-word text-navy sm:text-lg">
                    {selected.name || selected.role}
                  </h3>
                  <p className="text-xs wrap-break-word text-gray-500 sm:text-sm">{byline(selected)}</p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Stars count={selected.rating} />
                    <span style={{ color: selected.color }} className="text-[11px] font-bold">
                      {selected.service}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close"
                className="ml-2 flex size-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
              >
                <X size={20} aria-hidden />
              </button>
            </div>
            {/* Can be focused, so the arrow keys scroll a long letter. */}
            <p tabIndex={0} className="max-h-[60vh] overflow-y-auto overscroll-contain p-5 text-sm leading-relaxed -outline-offset-2 whitespace-pre-line text-gray-700 sm:p-8 sm:text-[15.5px]">
              {selected.text}
            </p>
          </>
        ) : null}
      </dialog>
    </section>
  );
}
