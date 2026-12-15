"use client";

import React from "react";
import Link from "next/link";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";

export default function DiamondStatement() {
  return (
    <section className="relative w-full bg-[#080808] text-white py-16 sm:py-24 lg:py-32 overflow-hidden border-y border-white/10">
      {/* Subtle ambient glow for glass depth */}
      <div className="pointer-events-none absolute top-1/4 left-1/3 h-80 w-80 rounded-full bg-white/[0.04] blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-1/4 h-72 w-72 rounded-full bg-neutral-400/[0.05] blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Staggered Two-Line Statement Headline */}
        <AnimateOnScroll direction="up" delay={80}>
          <div className="max-w-4xl mx-auto mb-10 sm:mb-16">
            <h2 className="font-sans text-2xl sm:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.08] text-left">
              <span className="block">
                <span className="text-white">Diamond-</span>
                <span className="text-neutral-500">first.</span>
              </span>
              <span className="block mt-1 sm:mt-2 pl-4 min-[380px]:pl-8 sm:pl-24 md:pl-36 lg:pl-48">
                <span className="text-white">Detail-</span>
                <span className="text-neutral-500">obsessed</span>
              </span>
            </h2>
          </div>
        </AnimateOnScroll>

        {/* Two-Column Editorial Block */}
        <AnimateOnScroll direction="up" delay={180}>
          <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
            {/* Left Column: Right-aligned Brand Statement */}
            <div className="md:col-span-5 text-left md:text-right pt-1">
              <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed">
                <span className="text-white font-medium">DNDIAMONDS</span> is a
                Hong Kong diamond house curating GIA &amp; IGI certified loose
                stones, bespoke settings, and rare brilliance for buyers who care
                about quality.
              </p>
            </div>

            {/* Right Column: Glass-Framed Diamond Card + Caption */}
            <div className="md:col-span-7 space-y-5 text-left">
              <Link
                href="/diamonds"
                className="group block relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-white/[0.04] backdrop-blur-md border border-white/15 shadow-[0_12px_40px_rgba(0,0,0,0.65)] transition-all duration-500 hover:border-white/30"
              >
                <img
                  src="/about/diamond-forjewelry.jpg"
                  alt="Precision cut loose diamonds curated by DNDIAMONDS"
                  className="w-full h-full object-cover grayscale contrast-110 transition-transform duration-700 ease-out group-hover:scale-105 group-hover:grayscale-0"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />
              </Link>

              <Link href="/diamonds" className="group inline-block space-y-1">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-white">
                  <span className="text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5">
                    ↘
                  </span>
                  <span>Curating Rare Brilliance.</span>
                </div>
                <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed pl-5">
                  Precision Cut &amp; Symmetry. Certified Hong Kong Direct.
                </p>
              </Link>
            </div>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
}
