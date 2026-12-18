"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Layout from "@/components/layout/Layout";
import { useStore } from "@/context/StoreContext";
import CategoryCarousel from "@/components/ui/CategoryCarousel";
import ExploreDiamonds from "@/components/ui/ExploreDiamonds";
import DiamondStatement from "@/components/ui/DiamondStatement";
import DiamondLegacyHero from "@/components/ui/DiamondLegacyHero";
import OurStorySection from "@/components/ui/OurStorySection";
import RecentBlogSection from "@/components/ui/RecentBlogSection";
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

  if (!Array.isArray(bestProducts) || bestProducts.length === 0) return null;

  return (
    <section className="py-10 sm:py-14 lg:py-16">
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="space-y-10">
      {/* Category-style Section Header with Navigation Arrows on the right */}
      <div className="flex items-end justify-between gap-4 border-b border-neutral-100 pb-6">
        <div className="text-left space-y-2 min-w-0">
          <span className="block text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.3em] text-neutral-400 uppercase">
            Curated Favorites
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-light tracking-wide text-neutral-900">
            Best Selling Products
          </h2>
        </div>

        {/* Navigation Arrow buttons */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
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
            spaceBetween={12}
            slidesPerView={1.35}
            autoplay={{ delay: 6000, disableOnInteraction: false }}
            breakpoints={{
              480: { slidesPerView: 2, spaceBetween: 16 },
              768: { slidesPerView: 3, spaceBetween: 20 },
              1024: { slidesPerView: 4, spaceBetween: 20 },
              1280: { slidesPerView: 6, spaceBetween: 20 },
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
      </div>
    </section>
  );
}

const FAQ_ITEMS = [
  {
    category: "Diamonds",
    question: "What is the difference between Natural and Lab-Grown Diamonds on your site?",
    answer:
      "We offer both earth-mined Natural Diamonds and ethically created Lab-Grown Diamonds, each graded by GIA, IGI, or HRD. You can browse each collection from the Diamond menu in the header, compare up to 4 stones side by side, and inspect stones with interactive 360° views.",
    link: { label: "Explore Natural Diamonds", href: "/diamonds?origin=natural" },
  },
  {
    category: "Certification",
    question: "Are your diamonds and jewelry pieces certified and hallmarked?",
    answer:
      "Yes. All loose diamonds include an official GIA, IGI, or HRD grading report, and our fine jewelry is crafted and hallmarked in solid 14K, 18K gold, or platinum.",
    link: { label: "View Certification Standards", href: "/certification" },
  },
  {
    category: "Bespoke",
    question: "Can I request a bespoke ring or custom diamond sourcing?",
    answer:
      "Absolutely. Visit our Bespoke page to customize your diamond shape, origin, and metal setting, or use the Custom Sourcing Inquiry on the Diamonds page and our Hong Kong gemologists will source your exact stone within 24 hours.",
    link: { label: "Start Bespoke Design", href: "/bespoke" },
  },
  {
    category: "Account & Enquiry",
    question: "How do Wishlist and WhatsApp enquiries work?",
    answer:
      "Sign in to save diamonds and jewelry to your Wishlist across devices or send direct WhatsApp enquiries to our Hong Kong Central Atelier concierge.",
    link: { label: "Browse Lab-Grown Diamonds", href: "/diamonds?origin=labgrown" },
  },
  {
    category: "Orders & Returns",
    question: "How long does insured delivery take, and what is your return policy?",
    answer:
      "Standard insured delivery takes 5–7 business days (with 2–3 day express courier at checkout), and you can track your orders anytime. Standard, non-customized jewelry has a 15-day return policy, while bespoke designs are final sale and backed by our lifetime craftsmanship warranty.",
    link: { label: "View My Orders", href: "/orders" },
  },
];

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section className="relative w-full bg-gradient-to-b from-[#FAFAFA] via-[#F3F1EC] to-[#FAFAFA] border-y border-neutral-100 py-14 sm:py-16 lg:py-24 overflow-hidden">
      {/* Subtle ambient glow for glassmorphism depth */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-72 w-72 rounded-full bg-amber-100/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-neutral-200/50 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="text-center space-y-3 mb-10">
          <span className="block text-[10px] sm:text-[11px] font-sans font-bold tracking-[0.3em] text-neutral-400 uppercase">
            Frequently Asked Questions
          </span>
          <h2 className="text-2xl sm:text-4xl lg:text-5xl font-light tracking-wide text-neutral-900">
            Client Guidance &amp; Policies
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 font-light max-w-xl mx-auto">
            Everything you need to know about our natural &amp; lab-grown diamonds,
            certification, bespoke design, and insured delivery.
          </p>
        </div>

        <div className="space-y-3.5 max-w-3xl mx-auto text-left">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="bg-white/75 backdrop-blur-md border border-white/90 rounded-xl overflow-hidden shadow-[0_8px_30px_rgba(18,18,18,0.04)] transition-all duration-300 hover:bg-white/90"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full p-5 sm:p-6 text-left flex justify-between items-center gap-4 cursor-pointer focus:outline-none"
                >
                  <div className="space-y-1">
                    <span className="block text-[9.5px] font-sans font-semibold uppercase tracking-[0.2em] text-[#9E6E58]">
                      {item.category}
                    </span>
                    <span className="block font-serif text-base sm:text-lg text-neutral-900 font-normal">
                      {item.question}
                    </span>
                  </div>
                  <span
                    className={`text-neutral-400 text-sm transform transition-transform duration-300 shrink-0 ${isOpen ? "rotate-180 text-neutral-900" : ""}`}
                  >
                    ▼
                  </span>
                </button>
                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-3 border-t border-neutral-200/50 text-xs sm:text-sm text-neutral-600 font-light leading-relaxed space-y-3">
                    <p>{item.answer}</p>
                    {item.link && (
                      <Link
                        href={item.link.href}
                        className="inline-flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-[0.15em] text-[#9E6E58] hover:text-neutral-900 transition-colors"
                      >
                        <span>{item.link.label}</span>
                        <span>→</span>
                      </Link>
                    )}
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
    <section className="w-full lg:bg-transparent overflow-hidden py-8 sm:py-12">
      <div className="relative mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 rounded-2xl overflow-hidden bg-white/60 border border-neutral-100">
          {/* Left Column: Text Content inside Frosted Glass Panel */}
          <div className="relative z-10 flex flex-col justify-center items-start p-4 sm:p-6 md:p-10 text-left">
            <AnimateOnScroll direction="up" delay={100}>
              <div className="backdrop-blur-xl border border-white/75 rounded-2xl p-5 sm:p-10 lg:p-12 shadow-[0_8px_32px_rgba(18,18,18,0.05)]">
                <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl xl:text-6xl font-light text-neutral-900 leading-tight tracking-wide">
                  Diamond Jewellery For Every Event
                </h2>
                <p className="mt-4 sm:mt-6 font-sans text-xs sm:text-sm md:text-base font-light text-neutral-600 leading-relaxed max-w-md">
                  We provide elegant, high-quality gold jewelry that speaks to your sense of style and identity.
                </p>
                <div className="mt-6 sm:mt-8">
                  <Link
                    href="/shop"
                    className="inline-flex justify-center items-center px-7 sm:px-8 py-3 sm:py-3.5 bg-neutral-900/90 backdrop-blur-sm hover:bg-[#322520] text-white transition-colors text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] rounded-full shadow-xs cursor-pointer animate-duration-300"
                  >
                    Shop Collection
                  </Link>
                </div>
              </div>
            </AnimateOnScroll>
          </div>
          {/* Right Column: Stacked Images */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 lg:grid-rows-2 gap-3 p-4 pt-0 sm:p-6 sm:pt-0 md:p-10 lg:pt-10">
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
      </div>
    </section>
  );
}

const HERO_WORD_SLIDES = [
  {
    eyebrow: "Diamonds • Natural",
    headline: "Pure, Earth-Mined Brilliance",
    subtitle: "GIA certified loose diamonds selected for exceptional fire and cut.",
    ctaLabel: "Explore Natural",
    ctaHref: "/diamonds?origin=natural",
    image: "/hero/white-round-diamond.jpg",
    isCutout: true,
  },
  {
    eyebrow: "Fine Jewelry • Rings",
    headline: "Crafted in 18K Gold & Diamonds",
    subtitle: "Timeless solitaire and halo rings designed for life's defining moments.",
    ctaLabel: "Explore Jewelry",
    ctaHref: "/shop",
    image: "/about/category-ring.png",
    isCutout: false,
  },
  {
    eyebrow: "Diamonds • Lab-Grown",
    headline: "Architectural Clarity, Ethically Crafted",
    subtitle: "Identical optical brilliance with IGI & GIA certification.",
    ctaLabel: "Explore Lab-Grown",
    ctaHref: "/diamonds?origin=labgrown",
    image: "/hero/white-emerald-diamond.jpg",
    isCutout: true,
  },
  {
    eyebrow: "Fine Jewelry • Necklaces",
    headline: "Modern Heirloom Elegance",
    subtitle: "Hand-finished fine gold and diamond pieces for effortless luxury.",
    ctaLabel: "Shop Collection",
    ctaHref: "/shop",
    image: "/about/gold_necklace_showcase.png",
    isCutout: false,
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
      <div className="w-full flex flex-col overflow-x-hidden select-none ">
        {/* ==================================================
            TOP EDITORIAL SECTION: DIAMOND LEGACY
            ================================================== */}
        <DiamondLegacyHero />

        {/* ==================================================
            SECTION 2: EXPLORE DIAMONDS (DIAMOND-FIRST SHOWCASE)
            ================================================== */}
        <ExploreDiamonds />
        {/* SECTION 3: DIAMOND STATEMENT */}
        <DiamondStatement />
        {/* SECTION 4: BEST SELLERS */}
        <BestSellersGrid />
        {/* SECTION 5: MARQUEE STRIP */}
        <MarqueeStrip />
        {/* SECTION 6: GOLD SHOWCASE */}
        <GoldShowcaseSection />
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
              <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-light tracking-wide text-white uppercase leading-tight mt-2">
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
        {/* SECTION 8: OUR STORY */}
        <OurStorySection />
        {/* SECTION 9: RECENT BLOG / JOURNAL */}
        <RecentBlogSection />
        {/* SECTION 9: FAQ */}
        <FAQSection />
      </div>
    </Layout>
  );
}
