import type { ReactNode } from "react";

/** The centred title above each homepage section. */
export function SectionHeading({ title, intro, width = 560 }: { title: ReactNode; intro: string; width?: number }) {
  return (
    <div className="mb-14 text-center">
      <h2 className="mb-4 text-[clamp(1.75rem,3.5vw,2.5rem)] leading-[1.2] font-extrabold tracking-[-0.3px] text-balance text-navy">
        {title}
      </h2>
      <p
        className="mx-auto text-[clamp(0.95rem,1.5vw,1.05rem)] leading-[1.7] text-gray-600"
        style={{ maxWidth: width }}
      >
        {intro}
      </p>
    </div>
  );
}
