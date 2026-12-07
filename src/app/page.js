"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Layout from "@/components/layout/Layout";
import { useStore } from "@/context/StoreContext";
import CategoryCarousel from "@/components/ui/CategoryCarousel";
import ExploreDiamonds from "@/components/ui/ExploreDiamonds";
import DiamondStatement from "@/components/ui/DiamondStatement";
import IsolatedHeroRing from "@/components/ui/IsolatedHeroRing";
import ProductCard from "@/components/ui/ProductCard";
import AnimateOnScroll from "@/components/ui/AnimateOnScroll";
import { useDispatch, useSelector } from "react-redux";
import { fetchMainPage } from "@/redux/landingSlice";
import { fetchCategories } from "@/redux/categorySlice";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";

const MARQUEE_ITEMS = [
  "Fine Jewellery",
  "Certified Diamonds",
  "Bespoke Design",
  "18K & Platinum",
  "GIA Certified",
  "Conflict-Free Gems",
  "Fine Jewellery",
  "Certified Diamonds",
  "Bespoke Design",
  "18K & Platinum",
  "GIA Certified",
  "Conflict-Free Gems",
];

function MarqueeStrip({ dark }) {
  return (
    <div className="bg-neutral-955 border-y border-gray-300 py-4 overflow-hidden">
      <div className="flex w-max animate-marquee whitespace-nowrap">
        {/* Double items for seamless infinite scroll animation */}
        <div className="flex">
          {MARQUEE_ITEMS.map((item, i) => (
            <span
              key={i}
              className={`inline-flex items-center gap-4 px-6 font-serif text-[10px] lg:text-[11px] xl:text-xs tracking-[0.3em] uppercase ${dark ? "text-neutral-500" : "text-neutral-400"
                }`}
            >
              {item}{" "}
              <span className={dark ? "text-neutral-700" : "text-neutral-200"}>
                ✦
              </span>
            </span>
          ))}
        </div>
        <div className="flex">
          {MARQUEE_ITEMS.map((item, i) => (
            <span
              key={`dup-${i}`}
              className={`inline-flex items-center gap-4 px-6 font-serif text-[10px] lg:text-[11px] xl:text-xs tracking-[0.3em] uppercase ${dark ? "text-neutral-500" : "text-neutral-400"
                }`}
            >
              {item}{" "}
              <span className={dark ? "text-neutral-700" : "text-neutral-200"}>
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function BestSellersGrid() {
  const { bestProducts } = useSelector((state) => state.landing);
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  if (!bestProducts || bestProducts.length === 0) return null;

  return (
    <div className="space-y-10">
      {/* Category-style Section Header with Navigation Arrows on the right */}
      <div className="flex items-end justify-between border-b border-neutral-100 pb-6">
        <div className="text-left space-y-2">
          <span className="block text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.3em] text-neutral-400 uppercase">
            Curated Favorites
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-light tracking-wide text-neutral-900">
            Best Selling Products
          </h2>
        </div>

        {/* Navigation Arrow buttons */}
        <div className="flex items-center space-x-3">
          <button
            ref={prevRef}
            className="w-10 h-10 rounded-full border border-neutral-900/10 hover:border-neutral-900/30 bg-white text-neutral-900 flex items-center justify-center transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50 active:scale-95 shadow-2xs"
            aria-label="Previous best sellers"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
          </button>
          <button
            ref={nextRef}
            className="w-10 h-10 rounded-full border border-neutral-900/10 hover:border-neutral-900/30 bg-white text-neutral-900 flex items-center justify-center transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-neutral-50 active:scale-95 shadow-2xs"
            aria-label="Next best sellers"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </div>
      </div>

      <AnimateOnScroll direction="up" delay={150} duration={850}>
        <div className="relative w-full">
          <Swiper
            modules={[Navigation, Autoplay]}
            onBeforeInit={(swiper) => {
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }}
            spaceBetween={20}
            slidesPerView={2}
            autoplay={{ delay: 6000, disableOnInteraction: false }}
            breakpoints={{
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 4 },
              1280: { slidesPerView: 6 },
            }}
            className="bestsellers-swiper py-2"
          >
            {bestProducts.map((prod) => (
              <SwiperSlide key={prod?._id} className="!h-auto flex">
                <div className="h-full w-full pb-4 flex flex-col">
                  <ProductCard item={prod} />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </AnimateOnScroll>
    </div>
  );
}

const FAQ_ITEMS = [
  {
    question: "How long does delivery take?",
    answer:
      "Standard delivery takes 5–7 business days. Express shipping (2–3 days) is available at checkout.",
  },
  {
    question: "Are your jewellery pieces certified and hallmarked?",
    answer:
      "Yes, all our jewellery pieces are officially certified and hallmarked. Every diamond above 0.5 carats is accompanied by an original GIA or IGI certificate, ensuring its color, clarity, cut, and weight are verified to international standards.",
  },
  {
    question: "Can I request a bespoke piece?",
    answer:
      "Absolutely. We specialise in custom fine jewellery. You can collaborate directly with our designers and master craftspeople to create a unique piece from select diamonds and precious metals. Please visit our Bespoke section or schedule a consultation.",
  },
  {
    question: "What is your return policy?",
    answer:
      "We offer a 15-day return policy for standard, non-customised jewellery items in their original, unworn condition. Customised and bespoke designs are final sale due to their unique, individual nature, but are covered under our lifetime craftsmanship warranty.",
  },
];

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="relative w-full bg-gradient-to-b from-[#FAFAFA] via-[#F3F1EC] to-[#FAFAFA] border-y border-neutral-100 py-16 lg:py-24 px-4 sm:px-8 lg:px-16 overflow-hidden">
      {/* Subtle ambient glow for glassmorphism depth */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-amber-100/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-neutral-200/50 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-[1200px]">
        <div className="text-center space-y-3 mb-12">
          <span className="block text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.3em] text-neutral-400 uppercase">
            Frequently Asked Questions
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-light tracking-wide text-neutral-900">
            Client Guidance &amp; Policies
          </h2>
        </div>

        <div className="space-y-4 max-w-3xl mx-auto text-left">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-white/70 backdrop-blur-md border border-white/90 rounded-xl overflow-hidden shadow-[0_8px_30px_rgba(18,18,18,0.04)] transition-all duration-300 hover:bg-white/85"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full p-5 sm:p-6 text-left flex justify-between items-center gap-4 cursor-pointer focus:outline-none"
                >
                  <span className="font-serif text-base sm:text-lg text-neutral-900 font-normal">
                    {item.question}
                  </span>
                  <span
                    className={`text-neutral-400 text-sm transform transition-transform duration-300 shrink-0 ${isOpen ? "rotate-180 text-neutral-900" : ""}`}
                  >
                    ▼
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-neutral-200/50 text-xs sm:text-sm text-neutral-600 font-light leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function GoldShowcaseSection() {
  return (
    <section className="w-full  lg:bg-transparent overflow-hidden my-6 sm:my-10 px-4 sm:px-8 lg:px-0">
      <div className="relative mx-auto w-full max-w-[1760px] grid grid-cols-1 lg:grid-cols-2 rounded-2xl  overflow-hidden">
        {/* Left Column: Text Content inside Frosted Glass Panel */}
        <div className="relative z-10 flex flex-col justify-center items-start p-6 sm:p-10 md:p-14 lg:p-16 text-left">
          <AnimateOnScroll direction="up" delay={100}>
            <div className=" backdrop-blur-xl border border-white/75 rounded-2xl p-6 sm:p-10 lg:p-12 shadow-[0_8px_32px_rgba(18,18,18,0.05)]">
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-light text-neutral-900 leading-tight tracking-wide">
                Diamond Jewellery For Every Event
              </h2>
              <p className="mt-4 sm:mt-6 font-sans text-xs sm:text-sm md:text-base font-light text-neutral-600 leading-relaxed max-w-md">
                We provide elegant, high-quality gold jewelry that speaks to your sense of style and identity.
              </p>
              <div className="mt-8">
                <Link
                  href="/shop"
                  className="inline-flex justify-center items-center px-8 py-3.5 bg-neutral-900/90 backdrop-blur-sm hover:bg-[#322520] text-white transition-colors text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] rounded-full shadow-xs cursor-pointer animate-duration-300"
                >
                  Shop Collection
                </Link>
              </div>
            </div>
          </AnimateOnScroll>
        </div>
        {/* Right Column: Stacked Images */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-2 p-2 sm:p-4 lg:p-0">
          <div className="aspect-[3/2] sm:aspect-square lg:aspect-auto lg:h-[350px] xl:h-[400px] rounded-xl sm:rounded-2xl overflow-hidden">
            <img
              src="/about/woman-hand-near-lips.jpg"
              alt="Model wearing golden rings and earrings"
              className="w-full h-full object-cover transition-transform duration-[8000ms] hover:scale-105"
            />
          </div>
          <div className="aspect-[3/2] sm:aspect-square lg:aspect-auto lg:h-[350px] xl:h-[400px] rounded-xl sm:rounded-2xl overflow-hidden">
            <img
              src="/about/Rings.jpg"
              alt="Gold diamond jewelry collection details"
              className="w-full h-full object-cover transition-transform duration-[8000ms] hover:scale-105"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

const HERO_WORD_SLIDES = [
  {
    lead: "Embrace",
    word: "Luxury",
    image: "/about/diamond-ring-isolated-black-background-3d-render.jpg",
    isCutout: true,
  },
  {
    lead: "Timeless",
    word: "Elegance",
    image: "/hero/elegance-necklace.jpg",
    isCutout: true,
  },
  {
    lead: "Bespoke",
    word: "Atelier",
    image: "/hero/atelier-hand.jpg",
    isCutout: true,
  },
];

export default function Home() {
  const dispatch = useDispatch();
  const { items: apiCategories } = useSelector((state) => state.categories);
  const [heroIdx, setHeroIdx] = useState(0);

  const categoriesList = useMemo(
    () => (apiCategories && apiCategories.length > 0 ? apiCategories : []),
    [apiCategories],
  );

  useEffect(() => {
    dispatch(fetchMainPage());
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    const timer = setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % HERO_WORD_SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, []);

  const currentHero = HERO_WORD_SLIDES[heroIdx];

  return (
    <Layout>
      <div className="w-full flex flex-col overflow-x-hidden select-none bg-[#F5F5F5]">
        {/* ==================================================
            SECTION 1: ANIMATED BLACK LUXURY HERO CAROUSEL
            ================================================== */}
        <section className="relative w-full min-h-[100svh] bg-[#070709] text-white pt-24 sm:pt-28 pb-7 sm:pb-12 overflow-hidden flex flex-col justify-between select-none">
          {/* Studio Spotlight & Champagne Ambient Depth */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(239,229,216,0.14)_0%,rgba(229,206,131,0.06)_28%,rgba(7,7,9,1)_68%)]" />
          <div className="pointer-events-none absolute top-1/4 left-1/2 -translate-x-1/2 h-[320px] sm:h-[420px] w-[320px] sm:w-[420px] rounded-full bg-[#EFE5D8]/[0.07] blur-[100px]" />

          {/* Responsive Flex Stage: Top Lead -> Center Word + Visual -> Bottom CTAs */}
          <div className="relative z-20 mx-auto w-full max-w-[1680px] px-4 sm:px-8 lg:px-12 xl:px-16 flex-1 flex flex-col justify-between">
            {/* Top Row: Lead Word + Mobile Slide Counter */}
            <div className="flex items-center justify-between pt-2 sm:pt-6">
              <div
                key={`top-${heroIdx}`}
                className="text-left sm:pl-10 lg:pl-24 animate-fade-in"
              >
                <h1 className="font-sans text-2xl sm:text-5xl lg:text-[54px] font-light tracking-tight text-white">
                  {currentHero.lead}
                </h1>
              </div>

              <span className="sm:hidden text-[10px] font-sans tracking-[0.25em] text-white/50 uppercase">
                {String(heroIdx + 1).padStart(2, "0")} / {String(HERO_WORD_SLIDES.length).padStart(2, "0")}
              </span>
            </div>

            {/* Center Stage: Giant Display Word + Floating Focal Visual */}
            <div className="relative flex-1 flex items-center justify-center my-2 sm:my-4 min-h-[250px] sm:min-h-[340px]">
              {/* Giant Animated Editorial Serif Display Words */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center z-[5] overflow-hidden"
              >
                {HERO_WORD_SLIDES.map((slide, idx) => {
                  const isActive = idx === heroIdx;
                  const isLongWord = slide.word.length > 7;
                  return (
                    <span
                      key={slide.word}
                      style={{
                        fontFamily:
                          'var(--font-playfair), "Playfair Display", Georgia, serif',
                      }}
                      className={`absolute block font-semibold tracking-[-0.03em] leading-none text-[#EFE5D8]/30 select-none whitespace-nowrap transition-all duration-1000 ease-out ${isLongWord
                        ? "text-[17vw] sm:text-[17vw] lg:text-[205px] xl:text-[255px]"
                        : "text-[24vw] sm:text-[22vw] lg:text-[255px] xl:text-[320px]"
                        } ${isActive
                          ? "opacity-100 scale-100 translate-y-0"
                          : "opacity-0 scale-95 translate-y-6"
                        }`}
                    >
                      {slide.word}
                    </span>
                  );
                })}
              </div>

              {/* Center Animated Focal Visuals */}
              <div className="pointer-events-none relative z-10 w-[260px] min-[400px]:w-[310px] sm:w-[460px] lg:w-[600px] aspect-[4/3] flex items-center justify-center">
                {HERO_WORD_SLIDES.map((slide, idx) => {
                  const isActive = idx === heroIdx;
                  return (
                    <div
                      key={slide.word}
                      className={`absolute inset-0 flex items-center justify-center transition-all duration-1000 ease-out ${isActive
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-105"
                        }`}
                    >
                      {slide.isCutout ? (
                        <IsolatedHeroRing
                          src={slide.image}
                          alt={`DNDIAMONDS ${slide.word}`}
                          className="w-full h-full object-contain brightness-105 contrast-110 drop-shadow-[0_24px_55px_rgba(0,0,0,0.95)]"
                        />
                      ) : (
                        <img
                          src={slide.image}
                          alt={`DNDIAMONDS ${slide.word}`}
                          className="w-[78%] h-[78%] object-cover rounded-full brightness-95 contrast-110 [mask-image:radial-gradient(closest-side,black_42%,transparent_94%)] drop-shadow-[0_24px_55px_rgba(0,0,0,0.95)]"
                        />
                      )}
                    </div>
                  );
                })}

                {/* Subtle 4-point diamond sparkle glint */}
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="white"
                  className="absolute top-[28%] left-[48%] opacity-85 animate-pulse z-20"
                >
                  <path d="M12 1L14.2 9.8L23 12L14.2 14.2L12 23L9.8 14.2L1 12L9.8 9.8L12 1Z" />
                </svg>
              </div>
            </div>

            {/* Bottom Row: Clean Pill CTAs + Left/Right Arrows */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-7 py-3 rounded-full bg-[#EFE5D8] hover:bg-white text-neutral-950 text-[10px] sm:text-[11px] font-semibold tracking-[0.15em] uppercase transition-all duration-300 shadow-lg cursor-pointer text-center"
                >
                  <span>Shop Now</span>
                </Link>
                <Link
                  href="/diamonds"
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-3 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/20 hover:bg-white/20 hover:border-white/40 text-white text-[10px] sm:text-[11px] font-medium tracking-[0.15em] uppercase transition-all duration-300 cursor-pointer text-center whitespace-nowrap"
                >
                  <span>Explore Diamonds</span>
                </Link>
              </div>

              {/* Left / Right Arrows */}
              <div className="flex items-center justify-center sm:justify-end gap-3 shrink-0">
                <button
                  onClick={() =>
                    setHeroIdx(
                      (prev) =>
                        (prev - 1 + HERO_WORD_SLIDES.length) %
                        HERO_WORD_SLIDES.length,
                    )
                  }
                  aria-label="Previous hero slide"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/20 hover:border-white/50 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-300 cursor-pointer shadow-lg active:scale-95"
                >
                  <svg
                    width="15"
                    height="15"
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
                  onClick={() =>
                    setHeroIdx((prev) => (prev + 1) % HERO_WORD_SLIDES.length)
                  }
                  aria-label="Next hero slide"
                  className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/20 hover:border-white/50 hover:bg-white/20 text-white flex items-center justify-center transition-all duration-300 cursor-pointer shadow-lg active:scale-95"
                >
                  <svg
                    width="15"
                    height="15"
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
        </section>

        {/* ==================================================
            SECTION 2: CATEGORY CAROUSEL (SIMPLE SWIPER)
            ================================================== */}
        {categoriesList && categoriesList.length > 0 && (
          <section
            id="section-categories"
            className="py-10 sm:py-16 lg:py-20 bg-neutral-50/30 border-y border-neutral-100/60 overflow-hidden"
          >
            <CategoryCarousel categories={categoriesList} />
          </section>
        )}

        {/* SECTION 3: BEST SELLERS */}
        <section className="py-10 sm:py-16 lg:py-20">
          <div className="mx-auto max-w-[1760px] px-4 sm:px-8 lg:px-12 xl:px-16">
            <BestSellersGrid />
          </div>
        </section>

        {/* SECTION 4: MARQUEE STRIP */}
        <MarqueeStrip />

        {/* SECTION 4.5: GOLD SHOWCASE */}
        <GoldShowcaseSection />

        {/* SECTION 5: DIAMOND STATEMENT */}
        <DiamondStatement />

        {/* SECTION 6: EXPLORE DIAMONDS */}
        <ExploreDiamonds />

        {/* SECTION 7: EDITORIAL CURATION BADGE */}
        <section className="relative w-full py-20 sm:py-24 lg:py-28 overflow-hidden bg-black text-center flex items-center justify-center">
          {/* Abstract Fluid Marble Background Image */}
          <div className="absolute inset-0 z-0 select-none pointer-events-none">
            <img
              src="/about/diamond-jewelry-luxury-fashion-jewelry.jpg"
              alt="Luxury fluid marble background"
              className="w-full h-full object-cover brightness-[0.2] scale-105"
            />
            {/* Cinematic Gradient Tint */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/60" />
          </div>

          <div className="relative z-10 mx-4 sm:mx-8 px-6 sm:px-12 lg:px-16 py-10 sm:py-14 max-w-4xl space-y-8 select-none text-white bg-white/[0.06] backdrop-blur-xl border border-white/15 rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.45)]">
            <AnimateOnScroll direction="up" delay={100}>
              <span className="block text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.3em] text-neutral-300 uppercase">
                ✦ Atelier Curation ✦
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light tracking-wide text-white uppercase leading-tight mt-2">
                Timeless Elegance &amp; Most Loved
              </h2>
            </AnimateOnScroll>
            <AnimateOnScroll direction="up" delay={200}>
              <p className="text-xs sm:text-sm md:text-base text-neutral-200 font-light leading-relaxed max-w-xl mx-auto tracking-wide">
                Designed to carry emotion, confidence, and individuality. Each
                piece in our curation becomes a reflection of who you are—crafted
                to feel personal, powerful, and enduring.
              </p>
            </AnimateOnScroll>
            <AnimateOnScroll direction="up" delay={300}>
              <div className="pt-4">
                <Link
                  href="/diamonds"
                  className="inline-flex items-center px-8 py-3.5 bg-white/10 backdrop-blur-md border border-white/40 rounded-xl text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-white transition-all duration-300 hover:bg-white hover:text-black group cursor-pointer shadow-xs"
                >
                  <span>Explore the collections</span>
                </Link>
              </div>
            </AnimateOnScroll>
          </div>
        </section>

        {/* SECTION 8: FAQ */}
        <FAQSection />
      </div>
    </Layout>
  );
}
