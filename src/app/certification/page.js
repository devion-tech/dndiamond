"use client";

import React, { useState } from "react";
import Layout from "@/components/layout/Layout";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import Link from "next/link";
import { FaExternalLinkAlt, FaShieldAlt } from "react-icons/fa";

const LABS = [
  {
    name: "GIA",
    title: "Gemological Institute of America",
    established: "1931",
    location: "Carlsbad · Hong Kong",
    badge: "Gold Standard",
    verifyUrl: "https://www.gia.edu/report-check",
    desc: "The world's foremost authority on natural diamonds. GIA created the 4Cs grading standard and operates an official laboratory in Central, Hong Kong.",
    points: [
      "Microscopic girdle laser inscriptions matching dossiers",
      "Double-blind independent gemologist grading",
      "Strictest benchmarks for cut proportions and fire",
    ],
  },
  {
    name: "IGI",
    title: "International Gemological Institute",
    established: "1975",
    location: "Antwerp · Hong Kong",
    badge: "Global Leader",
    verifyUrl: "https://www.igi.org/verify-your-report/",
    desc: "A premier authority for certifying both natural and lab-grown diamonds, featuring detailed Hearts & Arrows and light-performance assessments.",
    points: [
      "Advanced CVD & HPHT growth-origin screening",
      "Comprehensive finished-jewellery & loose dossiers",
      "Instant global digital report verification",
    ],
  },
  {
    name: "HRD Antwerp",
    title: "Hoge Raad voor Diamant",
    established: "1973",
    location: "Antwerp, Belgium",
    badge: "European Benchmark",
    verifyUrl: "https://my.hrdantwerp.com/",
    desc: "Europe's leading diamond grading council, renowned by legacy maisons for tamper-proof security certificates and precision fluorescence mapping.",
    points: [
      "High-security micro-text and UV hologram dossiers",
      "Strict European color and clarity calibration",
      "Detailed fluorescence and proportion diagrams",
    ],
  },
];

const FOUR_CS = [
  {
    key: "cut",
    title: "Cut",
    subtitle: "The Architecture of Brilliance",
    summary:
      "Cut determines how effectively a diamond captures and returns light. Even a colorless, flawless stone appears dull if cut too shallow or too deep.",
    scale: ["Ideal / 3EX", "Excellent", "Very Good", "Good", "Fair"],
    highlight:
      "We prioritize Triple Excellent (Cut, Polish & Symmetry) for maximum fire, brightness, and scintillation.",
  },
  {
    key: "color",
    title: "Color",
    subtitle: "Graded D (Colorless) to Z",
    summary:
      "Color grading measures the absence of body hue under controlled gemological lighting. D–F are completely colorless; G–J offer exceptional near-colorless value.",
    scale: [
      "D – F (Colorless)",
      "G – J (Near Colorless)",
      "K – M (Faint)",
      "Fancy Colors",
    ],
    highlight:
      "Every stone is color-graded face-down against master comparison stones by independent laboratories.",
  },
  {
    key: "clarity",
    title: "Clarity",
    subtitle: "Internal & Surface Purity",
    summary:
      "Evaluated at 10× magnification, clarity measures natural inclusions and external blemishes. Most stones graded VS2 or higher are completely eye-clean.",
    scale: ["FL / IF", "VVS1 – VVS2", "VS1 – VS2", "SI1 – SI2"],
    highlight:
      "Our founders inspect each stone visually beyond the certificate to ensure zero distracting inclusions or cloudiness.",
  },
  {
    key: "carat",
    title: "Carat",
    subtitle: "Precision Weight & Spread",
    summary:
      "One carat equals 0.20 grams (100 points). Two diamonds of identical carat weight can look noticeably different in size depending on cut proportions.",
    scale: [
      "0.50 – 0.99 ct",
      "1.00 – 1.49 ct",
      "1.50 – 2.49 ct",
      "2.50 ct+",
    ],
    highlight:
      "We evaluate millimeter spread alongside carat weight so you receive optimal visual presence for your budget.",
  },
];

export default function CertificationPage() {
  const [activeC, setActiveC] = useState("cut");
  const activeFourC = FOUR_CS.find((c) => c.key === activeC) || FOUR_CS[0];

  return (
    <Layout>
      <div className="w-full bg-[#FAFAFA] text-[#121212] font-sans selection:bg-[#121212]/10 selection:text-[#121212] overflow-x-hidden">
        {/* ==================================================
            SECTION 1: HERO HEADER
            ================================================== */}
        <section className="relative py-14 sm:py-20 lg:py-28 px-4 sm:px-8 lg:px-16 bg-gradient-to-b from-[#F4F1EA] via-[#FAF9F6] to-[#FAFAFA] border-b border-neutral-200/70 overflow-hidden">
          <div className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-white/80 blur-3xl" />

          <div className="relative z-10 max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 text-left space-y-6">
              <AnimateOnScroll direction="up" delay={100}>
                <div className="flex items-center gap-3">
                  <span className="w-8 h-[1px] bg-neutral-900/30" />
                  <span className="text-[10px] font-sans font-bold tracking-[0.35em] text-neutral-500 uppercase">
                    Authenticity &amp; Provenance
                  </span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-light text-[#121212] tracking-wide leading-[1.12] mt-4">
                  Gemological Certification
                </h1>
                <div className="w-16 h-[1px] bg-neutral-900/15 my-6" />
                <p className="text-neutral-600 font-light text-sm sm:text-base leading-relaxed max-w-2xl">
                  Every diamond curated by DNDIAMONDS is independently graded by
                  the world&apos;s most respected gemological laboratories—delivering
                  verified truth in cut, color, clarity, carat weight, and
                  conflict-free origin.
                </p>
              </AnimateOnScroll>
            </div>

            {/* Trust Badges */}
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2.5">
              {[
                "GIA · IGI · HRD",
                "Laser Inscribed",
                "KPCS Conflict-Free",
                "Hong Kong Verified",
              ].map((badge) => (
                <span
                  key={badge}
                  className="px-4 py-2 rounded-full bg-white/75 backdrop-blur-md border border-neutral-200/80 text-[10px] font-semibold tracking-[0.2em] uppercase text-neutral-700 shadow-2xs"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ==================================================
            SECTION 2: THE 4Cs & BEYOND (Interactive Diamond Grading Guide)
            ================================================== */}
        <section className="py-14 sm:py-20 px-4 sm:px-8 lg:px-16 bg-gradient-to-b from-[#FAF9F6] to-white border-b border-neutral-200/70">
          <div className="max-w-[1600px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div className="text-left space-y-2">
                <span className="text-[10px] font-sans font-bold tracking-[0.3em] text-neutral-400 uppercase block">
                  Gemological Standard
                </span>
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-light text-[#121212] tracking-wide">
                  Understanding the 4Cs
                </h2>
              </div>

              {/* Interactive 4Cs Pill Tabs */}
              <div className="inline-flex flex-wrap p-1 rounded-full bg-white border border-neutral-200/80 shadow-2xs gap-1">
                {FOUR_CS.map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setActiveC(item.key)}
                    className={`px-5 py-2 rounded-full text-[11px] font-bold tracking-[0.2em] uppercase transition-all cursor-pointer ${
                      activeC === item.key
                        ? "bg-neutral-950 text-white shadow-xs"
                        : "text-neutral-500 hover:text-neutral-900"
                    }`}
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Active 4C Detail Card */}
            <div className="bg-white/80 backdrop-blur-md border border-neutral-200/80 rounded-2xl p-6 sm:p-10 lg:p-12 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8 items-center text-left">
              <div className="lg:col-span-7 space-y-4">
                <span className="text-[10px] font-bold tracking-[0.25em] text-neutral-400 uppercase block">
                  {activeFourC.subtitle}
                </span>
                <h3 className="text-3xl sm:text-4xl font-serif font-light text-neutral-950">
                  {activeFourC.title}
                </h3>
                <p className="text-sm sm:text-base text-neutral-600 font-light leading-relaxed">
                  {activeFourC.summary}
                </p>
                <div className="pt-2 flex items-start gap-2.5 text-xs text-neutral-700 bg-[#FAF9F6] border border-neutral-200/60 rounded-xl p-4">
                  <FaShieldAlt className="text-neutral-800 mt-0.5 shrink-0" />
                  <span className="font-light leading-relaxed">
                    <strong className="font-medium text-neutral-900">
                      DNDIAMONDS Standard:
                    </strong>{" "}
                    {activeFourC.highlight}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3">
                <span className="text-[10px] font-bold tracking-[0.25em] text-neutral-400 uppercase block">
                  Grading Spectrum
                </span>
                <div className="space-y-2.5">
                  {activeFourC.scale.map((grade, i) => (
                    <div
                      key={grade}
                      className={`flex items-center justify-between px-4 py-3 rounded-xl border text-xs ${
                        i === 0
                          ? "bg-neutral-950 text-white border-neutral-950 font-medium"
                          : "bg-[#FAF9F6] text-neutral-700 border-neutral-200/70 font-light"
                      }`}
                    >
                      <span className="tracking-wide">{grade}</span>
                      <span className="text-[10px] uppercase tracking-widest opacity-70">
                        {i === 0 ? "Top Tier" : `Tier 0${i + 1}`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================
            SECTION 3: LABORATORY AUTHORITIES
            ================================================== */}
        <section className="py-14 sm:py-20 px-4 sm:px-8 lg:px-16 max-w-[1600px] mx-auto border-b border-neutral-200/70">
          <div className="text-left max-w-3xl space-y-4 mb-12 sm:mb-16">
            <AnimateOnScroll direction="up" delay={100}>
              <span className="text-[10px] font-sans font-bold tracking-[0.3em] text-neutral-400 uppercase">
                Independent Verification
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-light text-[#121212] tracking-wide mt-3">
                Laboratory Authorities
              </h2>
              <div className="w-16 h-[1px] bg-neutral-900/15 my-6" />
              <p className="text-neutral-600 font-light text-sm sm:text-base leading-relaxed">
                DNDIAMONDS never self-grades. Every diamond is evaluated by
                independent international gemological laboratories before
                entering our Hong Kong vault.
              </p>
            </AnimateOnScroll>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {LABS.map((lab, idx) => (
              <AnimateOnScroll
                key={lab.name}
                direction="up"
                delay={100 + idx * 100}
                duration={800}
              >
                <div className="bg-white border border-neutral-200/90 rounded-2xl p-8 shadow-xs flex flex-col justify-between h-full hover:shadow-lg hover:border-neutral-900 transition-all duration-500 text-left group">
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-neutral-100 pb-4">
                      <h3 className="font-serif text-2xl text-neutral-950 font-light uppercase tracking-wide">
                        {lab.name}
                      </h3>
                      <span className="text-[9px] font-bold text-neutral-600 uppercase tracking-widest bg-[#F8F9FA] border border-neutral-200/70 px-2.5 py-1 rounded-full">
                        {lab.badge}
                      </span>
                    </div>
                    <h4 className="text-[10px] font-bold text-neutral-800 tracking-wider uppercase font-sans">
                      {lab.title}
                    </h4>
                    <p className="text-xs text-neutral-500 leading-relaxed font-light">
                      {lab.desc}
                    </p>
                    <ul className="text-[11px] text-[#121212] space-y-2.5 pt-4 border-t border-neutral-100">
                      {lab.points.map((pt, pidx) => (
                        <li key={pidx} className="flex items-start gap-2.5">
                          <span className="h-1.5 w-1.5 bg-neutral-900 rounded-full shrink-0 mt-1.5" />
                          <span className="font-light text-neutral-700">
                            {pt}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-5 border-t border-neutral-100 mt-8 flex justify-between items-center text-[10px] font-mono text-neutral-400">
                    <span>
                      EST. {lab.established} · {lab.location}
                    </span>
                    <a
                      href={lab.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-neutral-800 hover:text-black font-sans font-semibold uppercase tracking-wider"
                    >
                      <span>Portal</span>
                      <FaExternalLinkAlt size={8} />
                    </a>
                  </div>
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </section>

        {/* ==================================================
            SECTION 4: ETHICAL ORIGIN & COMPLIANCE
            ================================================== */}
        <section className="py-14 sm:py-20 px-4 sm:px-8 lg:px-16 max-w-[1600px] mx-auto border-b border-neutral-200/70">
          <AnimateOnScroll direction="up" delay={150}>
            <div className="relative bg-[#0B0B0B] text-white rounded-2xl p-8 sm:p-12 md:p-16 shadow-xl text-left flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10 overflow-hidden">
              <div className="pointer-events-none absolute -top-20 right-1/4 h-72 w-72 rounded-full bg-white/[0.04] blur-3xl" />

              <div className="relative z-10 space-y-4 max-w-3xl">
                <span className="text-[10px] font-bold tracking-[0.25em] text-neutral-400 uppercase block">
                  Ethical Sourcing &amp; Compliance
                </span>
                <h3 className="text-2xl sm:text-4xl font-serif font-light tracking-wide text-white leading-tight">
                  Kimberley Process (KPCS) <br />
                  <span className="italic text-neutral-300">
                    &amp; Responsible Sourcing
                  </span>
                </h3>
                <p className="text-neutral-300 text-xs sm:text-sm font-light leading-relaxed">
                  Beyond laboratory grading certificates, every natural diamond
                  sourced by DNDIAMONDS adheres strictly to the United
                  Nations-backed Kimberley Process Certification Scheme (KPCS).
                  We guarantee 100% conflict-free provenance and transparent
                  chain-of-custody documentation.
                </p>
              </div>
              <div className="relative z-10 shrink-0 flex flex-col sm:flex-row lg:flex-col gap-3 w-full lg:w-auto">
                <span className="px-6 py-3.5 bg-white/[0.06] backdrop-blur-md border border-white/15 rounded-xl text-[10px] font-bold tracking-widest uppercase text-neutral-100 text-center">
                  ✓ 100% Conflict-Free
                </span>
                <span className="px-6 py-3.5 bg-white/[0.06] backdrop-blur-md border border-white/15 rounded-xl text-[10px] font-bold tracking-widest uppercase text-neutral-100 text-center">
                  ✓ RJC Certified Sourcing
                </span>
              </div>
            </div>
          </AnimateOnScroll>
        </section>

        {/* ==================================================
            SECTION 5: SHOWROOM CONSULTATION CTA
            ================================================== */}
        <section className="bg-white py-14 sm:py-24 text-center relative overflow-hidden">
          <div className="relative z-10 max-w-3xl mx-auto px-6 space-y-6 sm:space-y-8">
            <AnimateOnScroll direction="up" delay={100}>
              <span className="text-[10px] font-sans font-bold tracking-[0.35em] text-neutral-400 uppercase block">
                Hong Kong Showroom
              </span>
              <h2 className="text-3xl sm:text-5xl font-serif font-light tracking-wide text-neutral-950 leading-tight mt-3">
                Inspect Certificates in Person
              </h2>
              <div className="w-16 h-[1px] bg-neutral-900/15 mx-auto my-6" />
              <p className="text-neutral-500 font-light text-sm sm:text-base leading-relaxed max-w-xl mx-auto">
                Schedule a private viewing in Tsim Sha Tsui, Hong Kong to inspect
                GIA laser inscriptions under 10×–40× magnification and review
                original grading dossiers before purchasing.
              </p>

              <div className="pt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 w-full max-w-md sm:max-w-none mx-auto">
                <Link href="/contact" className="w-full sm:w-auto">
                  <button className="w-full sm:w-auto px-10 py-4 bg-neutral-950 text-white border border-neutral-950 text-xs font-bold uppercase tracking-[0.25em] hover:bg-neutral-800 transition-colors cursor-pointer focus:outline-none rounded-xl shadow-md text-center">
                    Book Private Viewing
                  </button>
                </Link>
                <Link href="/diamonds" className="w-full sm:w-auto">
                  <button className="w-full sm:w-auto px-10 py-4 border border-neutral-900 bg-transparent text-neutral-950 text-xs font-bold uppercase tracking-[0.25em] hover:bg-neutral-950 hover:text-white transition-colors cursor-pointer focus:outline-none rounded-xl text-center">
                    Explore Diamonds
                  </button>
                </Link>
              </div>
            </AnimateOnScroll>
          </div>
        </section>
      </div>
    </Layout>
  );
}
