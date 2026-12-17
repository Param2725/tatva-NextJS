"use client";

import { useEffect, useRef, useState } from "react";
import { ServiceCard } from "@/components/site/ServiceCard";
import { ServiceBody, ServiceTop } from "@/components/site/ServiceView";
import type { Service } from "@/lib/service-schema";

/** Draws the service with the same components as the website. */
export function ServicePreview({ service }: { service: Service }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ page: 0, box: 0 });

  // Page styles depend on the window width. Draw the page that wide, then shrink it to fit the space here.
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

  const shown = { ...service, title: service.title || service.name };

  return (
    <div className="space-y-8">
      <section aria-labelledby="preview-page">
        <h2 id="preview-page" className="mb-3 text-lg font-bold text-navy">
          Service page
        </h2>
        <div ref={ref} className="overflow-hidden rounded-xl border border-gray-300 bg-white">
          {size.page ? (
            <div style={{ width: size.page, zoom: size.box / size.page }}>
              {/* The banner leaves room for the website's menu, which is not shown here. */}
              <div inert className="-mt-16 lg:-mt-18">
                <ServiceTop service={shown} />
              </div>
              <ServiceBody service={shown} />
            </div>
          ) : null}
        </div>
      </section>

      <section aria-labelledby="preview-card">
        <h2 id="preview-card" className="mb-3 text-lg font-bold text-navy">
          Card on the homepage and services page
        </h2>
        <div inert className="max-w-sm">
          <ServiceCard service={shown} />
        </div>
      </section>
    </div>
  );
}
