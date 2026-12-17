"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Draws a page of the website as wide as this window, then shrinks it to fit the space here. */
export function PreviewFrame({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ page: 0, box: 0 });

  // Page styles depend on the window width, not on the width of this box.
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const observer = new ResizeObserver(() =>
      setSize({ page: document.documentElement.clientWidth, box: box.clientWidth }),
    );
    observer.observe(box);
    // Also changes when the scrollbar appears.
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="preview-page">
      <h2 id="preview-page" className="mb-3 text-lg font-bold text-navy">
        {title}
      </h2>
      <div ref={ref} className="overflow-hidden rounded-xl border border-gray-300 bg-white">
        {/* The banner leaves room for the website's menu, which is not shown here. */}
        {size.page ? (
          <div style={{ width: size.page, zoom: size.box / size.page }}>
            <div className="-mt-16 lg:-mt-18">{children}</div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
