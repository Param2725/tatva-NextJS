import { Star } from "lucide-react";
import { site } from "@/lib/site";

export function GoogleRating({ className = "" }: { className?: string }) {
  const { rating, reviewCount, checkedOn } = site.google;

  return (
    <a
      href={site.mapUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`group inline-flex items-start gap-3 ${className}`}
    >
      <Star size={26} className="mt-0.5 shrink-0 fill-orange text-orange" aria-hidden />
      <span>
        <span className="block text-lg font-semibold underline-offset-4 group-hover:underline">
          {rating} out of 5 on Google
        </span>
        <span className="block text-base opacity-75">
          {reviewCount} reviews, {checkedOn}
        </span>
      </span>
    </a>
  );
}
