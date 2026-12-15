"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const LEGACY_SLIDES = [
  {
    id: "diamond-legacy",
    title: "DIAMOND LEGACY",
    image: "/hero/diamond-legacy-editorial.jpg",
    alt: "DN Diamonds editorial portrait showcasing diamond drop earrings and 18K gold diamond tennis bracelet",
    hotspots: [
      {
        circleClass: "left-[43%] top-[86%]",
        boxClass: "left-[10%] lg:left-[13%] top-[52%] lg:top-[54%]",
        heading: "Quiet Strength",
        copy: "A diamond tennis bracelet crafted with precision and restraint, designed to accompany everyday moments with confidence.",
      },
      {
        circleClass: "left-[57.5%] top-[41%]",
        boxClass: "left-[60%] lg:left-[61%] top-[61%] lg:top-[62%]",
        heading: "Refined Presence",
        copy: "Certified diamond drops designed to highlight natural elegance, balancing modern form with enduring craftsmanship.",
        ctaLabel: "Explore Design",
        ctaHref: "/diamonds",
      },
    ],
  },
  {
    id: "radiant-brilliance",
    title: "RADIANT BRILLIANCE",
    image: "/hero/diamond-radiance-editorial.jpg",
    alt: "DN Diamonds editorial portrait showcasing solitaire diamond ring and diamond pendant necklace",
    hotspots: [
      {
        circleClass: "left-[43%] top-[80%]",
        boxClass: "left-[8%] lg:left-[11%] top-[44%] lg:top-[46%]",
        heading: "Pure Solitaire",
        copy: "A GIA certified round brilliant diamond set in solid 18K gold, engineered for timeless fire and light return.",
      },
      {
        circleClass: "left-[59%] top-[75%]",
        boxClass: "left-[68%] lg:left-[70%] top-[46%] lg:top-[48%]",
        heading: "Luminous Poise",
        copy: "A floating solitaire diamond pendant designed to sit effortlessly at the collarbone with understated grace.",
        ctaLabel: "Explore Natural",
        ctaHref: "/diamonds?origin=natural",
      },
    ],
  },
  {
    id: "eternal-clarity",
    title: "ETERNAL CLARITY",
    image: "/hero/diamond-clarity-editorial.jpg",
    alt: "DN Diamonds editorial portrait showcasing emerald-cut diamond earrings and pave eternity ring",
    hotspots: [
      {
        circleClass: "left-[41.5%] top-[39%]",
        boxClass: "left-[9%] lg:left-[12%] top-[56%] lg:top-[58%]",
        heading: "Step-Cut Fire",
        copy: "Architectural emerald-cut diamonds with hall-of-mirrors clarity, matched by hand in our Hong Kong atelier.",
      },
      {
        circleClass: "left-[62.5%] top-[76%]",
        boxClass: "left-[69%] lg:left-[71%] top-[48%] lg:top-[50%]",
        heading: "Timeless Band",
        copy: "A micro-pavé diamond eternity ring sculpted for fluid brilliance, tailored in natural or lab-grown diamonds.",
        ctaLabel: "Explore Lab-Grown",
        ctaHref: "/diamonds?origin=labgrown",
      },
    ],
  },
];

export default function DiamondLegacyHero() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % LEGACY_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused]);

  const currentSlide = LEGACY_SLIDES[slideIdx];

  const handleScrollDown = () => {
    const nextEl = document.getElementById("section-explore-diamonds");
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full bg-white pt-4 sm:pt-6 pb-8 sm:pb-12 border-b border-neutral-100 overflow-hidden select-none"
    >
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Giant Full-Width Editorial Serif Title */}
        <h1
          key={`legacy-title-${currentSlide.id}`}
          style={{
            fontFamily:
              'var(--font-playfair), "Playfair Display", Georgia, serif',
          }}
          className="w-full text-center uppercase font-light tracking-[-0.02em] leading-[0.95] text-neutral-950 text-2xl sm:text-[7.2vw] lg:text-[94px] xl:text-[120px] 2xl:text-[136px] py-2.5 sm:py-4 animate-fade-in whitespace-nowrap"
        >
          {currentSlide.title}
        </h1>

        {/* Wide Editorial Campaign Portrait Carousel */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/8.6] rounded-[4px] sm:rounded-[6px] overflow-hidden bg-[#B5977B]">
          {LEGACY_SLIDES.map((slide, idx) => {
            const active = idx === slideIdx;
            return (
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.alt}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${active ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
              />
            );
          })}

          {/* Subtle dark vignette for crisp white typography */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/30" />

          {/* Desktop Circular Hotspots & Callouts for Active Slide */}
          {currentSlide.hotspots.map((spot) => (
            <React.Fragment key={`${currentSlide.id}-${spot.heading}`}>
              <div
                className={`hidden md:block pointer-events-none absolute ${spot.circleClass} -translate-x-1/2 -translate-y-1/2 w-24 lg:w-32 xl:w-36 aspect-square rounded-full border border-white/75 transition-all duration-500`}
              />
              <div
                className={`hidden md:block absolute ${spot.boxClass} max-w-[230px] lg:max-w-[270px] text-white animate-fade-in`}
              >
                <h2
                  style={{
                    fontFamily:
                      'var(--font-playfair), "Playfair Display", Georgia, serif',
                  }}
                  className="text-base lg:text-xl font-normal uppercase tracking-[0.06em] pb-1.5 border-b border-white/65"
                >
                  {spot.heading}
                </h2>
                <p className="mt-2 text-[10px] lg:text-[11px] font-sans font-light uppercase tracking-[0.06em] leading-relaxed text-white/90">
                  {spot.copy}
                </p>
                {spot.ctaLabel && spot.ctaHref && (
                  <Link
                    href={spot.ctaHref}
                    className="inline-block mt-2.5 text-[10.5px] lg:text-[11px] font-sans font-medium uppercase tracking-[0.14em] text-white border-b border-white/80 hover:border-white hover:opacity-80 transition-opacity"
                  >
                    {spot.ctaLabel}
                  </Link>
                )}
              </div>
            </React.Fragment>
          ))}

          {/* Bottom-Left Vertical Scroll Pill */}
          <button
            type="button"
            onClick={handleScrollDown}
            aria-label="Scroll to diamond showcase"
            className="hidden sm:inline-flex items-center justify-center absolute left-4 lg:left-6 bottom-5 px-2 py-3.5 rounded-full border border-white/65 bg-black/15 backdrop-blur-xs text-white text-[9.5px] font-sans tracking-[0.22em] uppercase hover:bg-black/35 transition-colors cursor-pointer z-10"
            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
          >
            ← Scroll
          </button>

          {/* Bottom-Right Carousel Dots & Arrows */}
          <div className="absolute right-3 sm:right-4 lg:right-6 bottom-3 sm:bottom-5 z-10 flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 bg-black/25 backdrop-blur-sm border border-white/25 rounded-full px-2.5 py-1.5">
              {LEGACY_SLIDES.map((slide, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Show ${slide.title}`}
                    onClick={() => setSlideIdx(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${active ? "w-5 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80"
                      }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous campaign slide"
                onClick={() =>
                  setSlideIdx(
                    (prev) => (prev - 1 + LEGACY_SLIDES.length) % LEGACY_SLIDES.length,
                  )
                }
                className="w-8 h-8 rounded-full border border-white/50 bg-black/20 backdrop-blur-xs text-white hover:bg-white hover:text-neutral-950 flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next campaign slide"
                onClick={() =>
                  setSlideIdx((prev) => (prev + 1) % LEGACY_SLIDES.length)
                }
                className="w-8 h-8 rounded-full border border-white/50 bg-black/20 backdrop-blur-xs text-white hover:bg-white hover:text-neutral-950 flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
