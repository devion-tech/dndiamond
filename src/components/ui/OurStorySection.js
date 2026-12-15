"use client";

import React from "react";
import Link from "next/link";

const STORY_PILLARS = [
  {
    num: "01",
    title: "Optical Precision",
    desc: "Every diamond is hand-vetted for proportion, symmetry, and fire rather than carat weight alone.",
  },
  {
    num: "02",
    title: "Verified Provenance",
    desc: "Ethically sourced natural and lab-grown stones accompanied by official GIA, IGI, or HRD dossiers.",
  },
  {
    num: "03",
    title: "Central HK Salon",
    desc: "Private gemologist consultations and bespoke 18K gold or platinum craftsmanship in Hong Kong.",
  },
];

export default function OurStorySection() {
  return (
    <section
      id="section-our-story"
      className="w-full bg-white py-14 sm:py-20 lg:py-28 border-t border-neutral-100 overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-16 items-center">
          {/* Left Editorial Visual */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5] rounded-xl overflow-hidden bg-neutral-100 border border-neutral-200/70 group">
              <img
                src="/about/gold-ring-with-diamonds-hands-jeweler-working-with-it-his-workplace.jpg"
                alt="Master jeweler crafting fine diamond jewelry at DN Diamonds Hong Kong atelier"
                className="w-full h-full object-cover transition-transform duration-1000 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
                <div>
                  <span className="block text-[9.5px] font-sans font-semibold uppercase tracking-[0.24em] text-white/80">
                    Central, Hong Kong
                  </span>
                  <span className="block font-serif text-sm sm:text-base font-light tracking-wide mt-0.5">
                    Private Diamond Atelier
                  </span>
                </div>
                <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-white/85 border border-white/40 rounded-full px-3 py-1 backdrop-blur-xs">
                  Est. HK
                </span>
              </div>
            </div>
          </div>

          {/* Right Editorial Narrative */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7 text-left">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2.5">
                <span className="inline-block w-5 h-px bg-[#9E6E58]" />
                <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.28em] text-[#9E6E58]">
                  Our Story
                </span>
              </div>

              <h2
                className="text-2xl sm:text-4xl lg:text-5xl font-light text-neutral-950 tracking-tight leading-[1.15]"
              >
                Born From an Obsession With{" "}
                <span className="">
                  Pure Brilliance
                </span>
              </h2>

              <p className="text-xs sm:text-sm md:text-base text-neutral-600 font-sans font-light leading-relaxed max-w-2xl pt-1">
                From our private salon in Central, Hong Kong, DN Diamonds pairs
                independently certified natural and lab-grown diamonds with
                architectural 18K gold and platinum settings—crafted for collectors
                and milestone moments alike.
              </p>
            </div>

            {/* Minimal Hairline Numbered Pillars */}
            <div className="divide-y divide-neutral-200 border-y border-neutral-200">
              {STORY_PILLARS.map((item) => (
                <div
                  key={item.num}
                  className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 items-baseline"
                >
                  <div className="sm:col-span-4 flex items-center gap-3">
                    <span className="text-[10px] font-sans font-semibold tracking-[0.2em] text-[#9E6E58]">
                      {item.num}
                    </span>
                    <h3 className="text-xs sm:text-[13px] font-sans font-semibold uppercase tracking-[0.14em] text-neutral-950">
                      {item.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-8 text-xs sm:text-sm font-sans font-light text-neutral-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href="/our-story"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-neutral-950 hover:bg-[#9E6E58] text-white text-[10.5px] font-sans font-semibold tracking-[0.18em] uppercase transition-colors duration-300"
              >
                <span>Read Our Story</span>
                <span>→</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-neutral-300 hover:border-neutral-900 bg-white text-neutral-900 text-[10.5px] font-sans font-semibold tracking-[0.18em] uppercase transition-colors duration-300"
              >
                <span>Visit Atelier</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
