"use client";

import { ArrowRight, MessageCircle, Phone, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { site } from "@/lib/site";

/** The round button in the corner. It appears after two seconds. */
export function FloatingCta() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed right-6 bottom-6 z-40 flex animate-appear flex-col items-end gap-3">
      {isOpen ? (
        <div
          id="quick-contact"
          className="w-[280px] overflow-hidden rounded-2xl border-[1.5px] border-[#e0f2fe] bg-white shadow-[0_16px_48px_rgba(0,0,0,0.18)]"
        >
          <p className="flex items-center gap-2 bg-linear-135 from-blue to-cyan px-5 py-4 text-[13px] font-bold text-white">
            <span className="size-2 rounded-full bg-green-400" aria-hidden />
            Same-Day Response
          </p>
          <div className="p-5">
            <p className="mb-1 text-[14px] font-bold text-navy">Get Free Consultation</p>
            <p className="mb-3.5 text-[12.5px] leading-normal text-gray-500">
              Talk to our expert about company registration, MSME, trademark &amp; more.
            </p>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/#contact"
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center gap-2 rounded-xl bg-orange py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange-deep"
              >
                <ArrowRight size={14} aria-hidden />
                Request Callback
              </Link>
              <a
                href={site.phone.href}
                className="flex items-center justify-center gap-2 rounded-xl border-[1.5px] border-[#bae6fd] bg-ice py-2.5 text-sm font-bold text-blue transition-colors hover:bg-[#e0f2fe]"
              >
                <Phone size={14} aria-hidden />
                Call Now
              </a>
            </div>
          </div>
        </div>
      ) : null}

      <div className="relative">
        {isOpen ? null : (
          <span className="pointer-events-none absolute inset-0 animate-halo rounded-full bg-orange/20" aria-hidden />
        )}
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-controls="quick-contact"
          aria-label={isOpen ? "Close quick contact" : "Open quick contact"}
          className="relative flex size-14 items-center justify-center rounded-full bg-orange text-white shadow-[0_6px_24px_rgba(247,127,0,0.45)] transition-transform duration-300 hover:scale-108"
        >
          {isOpen ? <X size={22} aria-hidden /> : <MessageCircle size={22} aria-hidden />}
        </button>
      </div>
    </div>
  );
}
