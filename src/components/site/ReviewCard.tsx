import { Quote, Star } from "lucide-react";
import type { ReactNode } from "react";
import type { ShownReview } from "@/lib/review-schema";

const previewLength = 180;

function preview(text: string) {
  return text.length <= previewLength ? text : `${text.slice(0, previewLength).trim()}…`;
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

function Initials({ review, className }: { review: ShownReview; className: string }) {
  return (
    <span
      aria-hidden
      style={{ backgroundImage: `linear-gradient(135deg, ${review.color}, #48cae4)` }}
      className={`flex shrink-0 items-center justify-center rounded-full text-[14px] font-bold text-white ${className}`}
    >
      {review.initials}
    </span>
  );
}

const byline = (review: ShownReview) => [review.name && review.role, review.company].filter(Boolean).join(", ");

/** The beginning of a client's letter. */
export function ReviewCard({ review, onOpen }: { review: ShownReview; onOpen?: () => void }) {
  return (
    <div className="flex min-h-[380px] w-full flex-col rounded-2xl border-[1.5px] border-[#e2f4fb] bg-white p-6 shadow-[0_4px_14px_rgba(0,0,0,0.03)] transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-8">
      <div className="mb-5 flex items-start justify-between">
        <Quote size={28} style={{ color: review.color }} className="opacity-20" aria-hidden />
        <Stars count={review.rating} />
      </div>
      <blockquote className="flex-1 text-[14px] leading-[1.7] wrap-break-word text-gray-700 italic">
        &ldquo;{preview(review.text)}&rdquo;{" "}
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Read more: the full letter from ${review.company}`}
          style={{ color: review.color }}
          className="relative font-semibold not-italic after:absolute after:-inset-x-2 after:-inset-y-2.5 hover:underline"
        >
          Read more
        </button>
      </blockquote>
      <div className="mt-auto flex items-center gap-3 border-t border-gray-100 pt-5">
        <Initials review={review} className="size-11 shadow-sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-navy">{review.name || review.role}</p>
          <p className="truncate text-xs font-medium text-gray-500">{byline(review)}</p>
          <p style={{ color: review.color }} className="mt-1 text-[10px] font-bold tracking-[0.5px] uppercase">
            {review.service}
          </p>
        </div>
      </div>
    </div>
  );
}

type LetterProps = { review: ShownReview; headingId: string; closeButton?: ReactNode };

/** The whole letter, with its writer on top. */
export function ReviewLetter({ review, headingId, closeButton }: LetterProps) {
  return (
    <>
      <div className="flex items-center justify-between border-b border-gray-100 bg-slate-50 p-5 sm:p-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <Initials review={review} className="size-10 shadow-md sm:size-12" />
          <div className="min-w-0">
            <h3 id={headingId} className="text-base font-bold wrap-break-word text-navy sm:text-lg">
              {review.name || review.role}
            </h3>
            <p className="text-xs wrap-break-word text-gray-500 sm:text-sm">{byline(review)}</p>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Stars count={review.rating} />
              <span style={{ color: review.color }} className="text-[11px] font-bold">
                {review.service}
              </span>
            </div>
          </div>
        </div>
        {closeButton}
      </div>
      {/* Can be focused, so the arrow keys scroll a long letter. */}
      <p
        tabIndex={0}
        className="max-h-[60vh] overflow-y-auto overscroll-contain p-5 text-sm leading-relaxed wrap-break-word -outline-offset-2 whitespace-pre-line text-gray-700 sm:p-8 sm:text-[15.5px]"
      >
        {review.text}
      </p>
    </>
  );
}
