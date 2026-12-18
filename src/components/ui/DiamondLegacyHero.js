"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSelector } from "react-redux";

export default function DiamondLegacyHero() {
  const { items: landingItems, loading: landingLoading } = useSelector(
    (state) => state.landing
  );
  const [slideIdx, setSlideIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = useMemo(() => {
    if (!Array.isArray(landingItems) || landingItems.length === 0) {
      return [];
    }

    return landingItems
      .map((item, idx) => {
        if (typeof item === "string") {
          return {
            id: `hero-slide-${idx}`,
            title: "",
            image: item,
            alt: "DN Diamonds",
            description: "",
          };
        }
        const imageUrl =
          item?.image || item?.image_url || item?.url || item?.coverImage || "";
        if (!imageUrl && !item?.title && !item?.description) return null;
        return {
          id: item?._id || item?.id || `hero-slide-${idx}`,
          title: item?.title || "",
          image: imageUrl,
          alt: item?.title || "DN Diamonds",
          description: item?.description || "",
        };
      })
      .filter(Boolean);
  }, [landingItems]);

  const safeIdx = slides.length > 0 ? slideIdx % slides.length : 0;

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const handleScrollDown = () => {
    const nextEl = document.getElementById("section-explore-diamonds");
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (landingLoading && slides.length === 0) {
    return (
      <section className="w-full bg-white pt-4 sm:pt-6 pb-8 sm:pb-12 border-b border-neutral-100">
        <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 animate-pulse">
          <div className="h-10 sm:h-16 lg:h-24 w-2/3 mx-auto bg-neutral-200/70 rounded my-3 sm:my-5" />
          <div className="w-full aspect-[4/3] sm:aspect-[16/8.6] rounded-[4px] sm:rounded-[6px] bg-neutral-200/60" />
        </div>
      </section>
    );
  }

  if (slides.length === 0) {
    return null;
  }

  const currentSlide = slides[safeIdx];

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full bg-white pt-4 sm:pt-6 pb-8 sm:pb-12 border-b border-neutral-100 overflow-hidden select-none"
    >
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Giant Full-Width Editorial Serif Title */}
        {currentSlide.title && (
          <h1
            key={`legacy-title-${currentSlide.id}`}
            style={{
              fontFamily:
                'var(--font-playfair), "Playfair Display", Georgia, serif',
            }}
            className="w-full text-center uppercase font-light tracking-[-0.02em] leading-[1.02] text-neutral-950 text-2xl sm:text-[7.2vw] lg:text-[94px] xl:text-[120px] 2xl:text-[136px] py-2.5 sm:py-4 animate-fade-in break-words"
          >
            {currentSlide.title}
          </h1>
        )}

        {/* Wide Editorial Campaign Portrait Carousel */}
        {currentSlide.image && (
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/8.6] rounded-[4px] sm:rounded-[6px] overflow-hidden bg-neutral-100">
            {slides.map((slide, idx) => {
              const active = idx === safeIdx;
              if (!slide.image) return null;
              return (
                <img
                  key={slide.id}
                  src={slide.image.image}
                  alt={slide.alt}
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700 ease-out ${active ? "opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                />
              );
            })}

            {/* Subtle dark vignette for crisp white typography */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/20" />

            {/* Dynamic Backend Description Overlay */}
            {currentSlide.description && (
              <div
                key={`desc-${currentSlide.id}`}
                className="hidden sm:block absolute left-14 lg:left-20 bottom-6 lg:bottom-8 max-w-md lg:max-w-lg text-white z-10 animate-fade-in"
              >
                <div className="bg-black/30 backdrop-blur-md border border-white/20 rounded-xl px-5 py-4 shadow-lg">
                  <p className="text-xs lg:text-sm font-sans font-light leading-relaxed text-white/95">
                    {currentSlide.description}
                  </p>
                  <Link
                    href="/diamonds"
                    className="inline-block mt-2.5 text-[10.5px] font-sans font-semibold uppercase tracking-[0.16em] text-white border-b border-white/75 hover:border-white transition-colors"
                  >
                    Explore Diamonds →
                  </Link>
                </div>
              </div>
            )}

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
            {slides.length > 1 && (
              <div className="absolute right-3 sm:right-4 lg:right-6 bottom-3 sm:bottom-5 z-10 flex items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-1.5 bg-black/25 backdrop-blur-sm border border-white/25 rounded-full px-2.5 py-1.5">
                  {slides.map((slide, idx) => {
                    const active = idx === safeIdx;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        aria-label={`Show ${slide.title || `slide ${idx + 1}`}`}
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
                        (prev) => (prev - 1 + slides.length) % slides.length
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
                      setSlideIdx((prev) => (prev + 1) % slides.length)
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
            )}
          </div>
        )}

        {/* Dynamic Mobile Description */}
        {currentSlide.description && (
          <p className="sm:hidden mt-3 text-xs font-sans font-light text-neutral-600 leading-relaxed text-center px-2">
            {currentSlide.description}
          </p>
        )}
      </div>
    </section>
  );
}
