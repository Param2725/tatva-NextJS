"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { getImageProps } from "next/image";
import { useState } from "react";
import { useAutoplay } from "@/lib/use-autoplay";

const slides = [
  {
    image: "business-registration",
    alt: "Business registration services",
    text: "Business Registration Services.",
  },
  {
    image: "trademark",
    alt: "Trademark registration process",
    text: "Streamlined 6-step Trademark Registration Process To Protect Your Brand Identity.",
  },
  {
    image: "iso",
    alt: "ISO and compliance certifications",
    text: "Comprehensive ISO and Compliance Certifications For Quality and Security Management.",
  },
  {
    image: "gem",
    alt: "GeM registration online service provider",
    text: "End-To-End GeM Portal Registration And Online Service Provider Solutions.",
  },
  {
    image: "iem",
    alt: "One stop solution for IEM registration",
    text: "One-Stop Solution For Complete IEM Registration And Continuous Expert Support.",
  },
];

function SlideImage({ image, alt, eager }: { image: string; alt: string; eager: boolean }) {
  const common = { alt, quality: 90, loading: eager ? "eager" : "lazy" } as const;
  const { props: desktop } = getImageProps({
    ...common,
    src: `/carousel/${image}.png`,
    width: 1598,
    height: 648,
    sizes: "(min-width: 1280px) 1216px, 100vw",
  });
  const { props: mobile } = getImageProps({
    ...common,
    src: `/carousel/mobile/${image}.png`,
    width: 840,
    height: 1494,
    sizes: "420px",
  });

  return (
    <picture>
      <source media="(max-width: 639px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- the props come from next/image */}
      <img {...desktop} className="size-full object-cover object-center" />
    </picture>
  );
}

const arrowClass =
  "absolute top-1/2 z-30 -translate-y-1/2 rounded-full border border-white/20 bg-white/10 p-2 text-white opacity-0 shadow-lg backdrop-blur-md transition duration-300 group-hover:translate-x-0 group-hover:opacity-100 hover:border-orange-500 hover:bg-orange-500 focus-visible:translate-x-0 focus-visible:opacity-100 sm:p-3";

export function PremiumCarousel() {
  const [current, setCurrent] = useState(0);
  const move = (step: number) => setCurrent((index) => (index + step + slides.length) % slides.length);
  const pauseProps = useAutoplay(() => move(1), 4500, current);

  return (
    <section className="flex w-full justify-center bg-ice pb-12">
      <div className="shell w-full">
        <div
          {...pauseProps}
          data-dark
          role="region"
          aria-roledescription="carousel"
          aria-label="Our registration services"
          className="group relative mx-auto aspect-[9/16] min-h-[250px] w-full max-w-[420px] overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] sm:aspect-video sm:min-h-[400px] sm:max-w-none sm:bg-[#0a192f] lg:aspect-[16/7]"
        >
          {slides.map((slide, index) => (
            <div
              key={slide.image}
              aria-hidden={index !== current}
              className={`absolute inset-0 transition-opacity duration-800 ease-in-out ${
                index === current ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
              }`}
            >
              <SlideImage image={slide.image} alt={slide.alt} eager={index === 0} />
              <p className="sr-only leading-normal font-semibold tracking-wide text-white drop-shadow-2xl [text-shadow:0_2px_4px_rgba(0,0,0,0.9),0_4px_12px_rgba(0,0,0,0.6)] sm:not-sr-only sm:absolute sm:bottom-8 sm:left-8 sm:max-w-[70%] sm:text-lg md:text-xl">
                {slide.text}
              </p>
            </div>
          ))}

          <button
            type="button"
            onClick={() => move(-1)}
            aria-label="Previous image"
            className={`${arrowClass} left-4 -translate-x-4`}
          >
            <ChevronLeft className="size-5 sm:size-6" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => move(1)}
            aria-label="Next image"
            className={`${arrowClass} right-4 translate-x-4`}
          >
            <ChevronRight className="size-5 sm:size-6" aria-hidden />
          </button>

          <div className="absolute right-6 bottom-6 z-30 flex items-center gap-2 sm:right-8 sm:bottom-8">
            {slides.map((slide, index) => (
              <button
                key={slide.image}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Show image ${index + 1}`}
                aria-current={index === current}
                className={`relative h-2 rounded-full transition-[width,background-color] duration-300 after:absolute after:-inset-x-1 after:-inset-y-3 ${
                  index === current ? "w-8 bg-orange-500" : "w-2 bg-white/50 hover:bg-white/90"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
