"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useRef, useState, useSyncExternalStore } from "react";
import { ReviewCard, ReviewLetter } from "@/components/site/ReviewCard";
import { SectionHeading } from "@/components/site/SectionHeading";
import type { ShownReview } from "@/lib/review-schema";
import { useAutoplay } from "@/lib/use-autoplay";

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

const arrowClass =
  "flex size-11 items-center justify-center rounded-full bg-white text-navy shadow-md transition-colors hover:bg-navy hover:text-white";

export function Testimonials({ reviews }: { reviews: ShownReview[] }) {
  const perView = useCardsPerView();
  const lastIndex = Math.max(0, reviews.length - perView);
  const [index, setIndex] = useState(0);
  const current = Math.min(index, lastIndex);
  const [selected, setSelected] = useState<ShownReview>();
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

  function open(review: ShownReview) {
    setSelected(review);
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
              {reviews.map((review, position) => (
                <li
                  key={review.id}
                  inert={position < current || position >= current + perView}
                  className="flex w-full shrink-0 sm:w-[calc(50%-12px)] lg:w-[calc((100%-48px)/3)]"
                >
                  <ReviewCard review={review} onOpen={() => open(review)} />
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
          <ReviewLetter
            review={selected}
            headingId="letter-heading"
            closeButton={
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close"
                className="ml-2 flex size-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-700"
              >
                <X size={20} aria-hidden />
              </button>
            }
          />
        ) : null}
      </dialog>
    </section>
  );
}
