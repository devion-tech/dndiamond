"use client";

import React from "react";
import Link from "next/link";

const SHAPES = [
  { name: "ROUND", file: "round.webp", val: "Round" },
  { name: "CUSHION", file: "cushion.webp", val: "Cushion" },
  { name: "PRINCESS", file: "princess.webp", val: "Princess" },
  { name: "EMERALD", file: "emerald.webp", val: "Emerald" },
  { name: "PEAR", file: "pear.webp", val: "Pear" },
  { name: "OVAL", file: "oval.webp", val: "Oval" },
  { name: "RADIANT", file: "radiant.webp", val: "Radiant" },
  { name: "ASSCHER", file: "asscher.webp", val: "Asscher" },
  { name: "MARQUISE", file: "marquise.webp", val: "Marquise" },
  { name: "HEART", file: "heart.webp", val: "Heart" },
];
export default function ExploreDiamonds() {
  return (
    <section
      id="section-explore-diamonds"
      className="relative py-14 sm:py-16 lg:py-20 overflow-hidden"
    >
      {/* Subtle ambient background highlights */}
      <div className="pointer-events-none absolute top-10 right-10 h-80 w-80 rounded-full " />

      <div className="relative z-10 mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className=" ">
          {/* Header & CTA Row */}
          <div className="w-full flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            {/* Header Info */}
            <div className="space-y-3 flex-1 max-w-3xl">
              <span className="block text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.3em] text-neutral-400 uppercase">
                Certified Shapes
              </span>
              <h2 className="text-2xl sm:text-4xl font-light text-neutral-900 tracking-wide leading-tight">
                Explore Our Diamonds
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-neutral-500 font-light leading-relaxed w-full">
                Select a shape to explore our GIA &amp; IGI certified loose diamonds.
              </p>
            </div>
            <div className="shrink-0 flex justify-start lg:justify-end">
              <Link
                href="/diamonds"
                className="inline-flex items-center h-max w-max gap-2 border border-neutral-900 bg-neutral-900 text-white hover:bg-transparent hover:text-neutral-900 px-8 py-3.5 text-[10px] sm:text-xs font-bold tracking-[0.25em] uppercase rounded-xl transition-all duration-300 shadow-xs cursor-pointer"
              >
                <span>EXPLORE DIAMONDS</span>
                <span>→</span>
              </Link>
            </div>
          </div>
          {/* Shape Icons Grid */}
          <div className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-y-6 gap-x-4 sm:gap-x-5 w-full pt-8 mt-6 border-t border-neutral-100 justify-items-center">
            {SHAPES.map((shape) => (
              <Link
                key={shape.name}
                href={`/diamonds?shape=${shape.val}`}
                className="group flex flex-col items-center justify-center space-y-2.5"
              >
                {/* Icon Container */}
                <div className="relative h-16 w-16 sm:h-20 sm:w-20 rounded-full  flex items-center justify-center transition-all">
                  <img
                    src={`/diamonds/${shape.file}`}
                    alt={`${shape.val} Cut Diamond`}
                    className="h-16 w-16 object-contain rounded-2xl transition-transform duration-500 ease-out group-hover:scale-110  will-change-transform"
                  />
                </div>
                {/* Label */}
                <span className="w-full text-center font-sans text-[9px] sm:text-[10px] tracking-[0.25em] text-neutral-500 font-normal uppercase group-hover:text-black ransition-colors duration-300">
                  {shape.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
