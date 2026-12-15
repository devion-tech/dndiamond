"use client";

import React, { useState } from "react";
import Link from "next/link";
import { FiArrowUpRight, FiClock, FiX } from "react-icons/fi";

const BLOG_POSTS = [
  {
    id: "natural-vs-lab-grown-diamonds",
    category: "Diamond Guide",
    date: "December 2026",
    readTime: "4 min read",
    title: "Natural vs. Lab-Grown Diamonds: Choosing Your Ideal Stone",
    excerpt:
      "Both share identical optical fire and crystal structure—discover how origin, rarity, and budget shape the right diamond for you.",
    image: "/about/diamond-forjewelry.jpg",
    cta: { label: "Explore Natural Diamonds", href: "/diamonds?origin=natural" },
    paragraphs: [
      "Natural diamonds are formed over billions of years deep within the earth, carrying geological rarity and long-term collector appeal. Lab-grown diamonds are created in controlled environments using HPHT or CVD processes, resulting in the exact same chemical, physical, and optical properties.",
      "Both natural and lab-grown stones in our Hong Kong vault are independently graded by GIA, IGI, or HRD across the 4Cs—Carat, Color, Clarity, and Cut.",
      "Whether you prioritize natural rarity or larger carat size within your budget, you can compare stones side by side and inspect every facet in our live 360° viewer before booking a private consultation.",
    ],
  },
  {
    id: "understanding-4cs-and-360-inspection",
    category: "Certification",
    date: "November 2026",
    readTime: "5 min read",
    title: "Reading GIA & IGI Reports Beyond the 4Cs",
    excerpt:
      "Why cut proportions, table and depth percentages, and 360° facet inspection matter just as much as color and clarity grades.",
    image: "/about/luxury-gold-diamond-jewelery.jpg",
    cta: { label: "View Certification Standards", href: "/certification" },
    paragraphs: [
      "Two diamonds with identical color and clarity grades can perform very differently in natural light depending on their cut proportions, polish, and symmetry.",
      "In our loose diamond catalog, every stone lists its table percentage, depth percentage, fluorescence, measurements, and official GIA or IGI report number so you can evaluate light return objectively.",
      "Pair those specifications with our interactive 360° diamond viewer to inspect facet alignment and eye-cleanliness from every angle before making your selection.",
    ],
  },
  {
    id: "inside-hong-kong-bespoke-atelier",
    category: "Bespoke Craft",
    date: "November 2026",
    readTime: "3 min read",
    title: "From Loose Diamond to Bespoke Heirloom in Central, HK",
    excerpt:
      "A closer look at how our gemologists and master setters craft tailored 18K gold and platinum rings around your chosen stone.",
    image:
      "/about/master-jeweler-crafting-sapphire-diamond-ring-workshop.jpg",
    cta: { label: "Start Bespoke Design", href: "/bespoke" },
    paragraphs: [
      "Every bespoke commission begins with selecting the center diamond—whether from our live Hong Kong vault or custom-sourced globally within 24 hours.",
      "Once your stone is confirmed, our atelier designers refine prong geometry, gallery height, and band proportions in solid 14K, 18K gold, or platinum to maximize brilliance and everyday comfort.",
      "Finished pieces undergo final hallmarking and quality inspection before insured delivery or private handover at our Central, Hong Kong atelier.",
    ],
  },
];

export default function RecentBlogSection() {
  const [activePost, setActivePost] = useState(null);

  return (
    <section className="w-full bg-white py-14 sm:py-16 lg:py-24 border-t border-neutral-100">
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-neutral-100">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2.5">
              <span className="inline-block w-5 h-px bg-[#9E6E58]" />
              <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.28em] text-[#9E6E58]">
                The Atelier Journal
              </span>
            </div>
            <h2
              style={{
                fontFamily:
                  'var(--font-playfair), "Playfair Display", Georgia, serif',
              }}
              className="text-2xl sm:text-4xl font-light text-neutral-950 tracking-tight"
            >
              Recent Stories &amp; Guides
            </h2>
          </div>

          <Link
            href="/diamonds"
            className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#9E6E58] transition-colors"
          >
            <span>Explore Loose Diamonds</span>
            <span>→</span>
          </Link>
        </div>

        {/* 3-Column Blog Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 pt-8">
          {BLOG_POSTS.map((post) => (
            <article
              key={post.id}
              onClick={() => setActivePost(post)}
              className="group cursor-pointer bg-[#FAF9F7] border border-neutral-200/75 rounded-[12px] overflow-hidden hover:border-neutral-400 hover:shadow-[0_18px_42px_-20px_rgba(0,0,0,0.14)] transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-black/10 text-[9.5px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-900">
                  {post.category}
                </span>
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3 text-[10.5px] font-sans text-neutral-500">
                    <span>{post.date}</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <FiClock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>

                  <h3
                    style={{
                      fontFamily:
                        'var(--font-playfair), "Playfair Display", Georgia, serif',
                    }}
                    className="text-xl font-normal text-neutral-950 group-hover:text-[#9E6E58] transition-colors leading-snug"
                  >
                    {post.title}
                  </h3>

                  <p className="text-xs sm:text-sm font-sans font-light text-neutral-600 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-neutral-200/70 flex items-center justify-between text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-900 group-hover:text-[#9E6E58] transition-colors">
                  <span>Read Article</span>
                  <FiArrowUpRight className="w-4 h-4" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Article Reader Modal */}
      {activePost && (
        <div
          onClick={() => setActivePost(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[12px] max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200"
          >
            <div className="relative aspect-[16/9] w-full bg-neutral-100 overflow-hidden">
              <img
                src={activePost.image}
                alt={activePost.title}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setActivePost(null)}
                aria-label="Close article"
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 text-neutral-900 flex items-center justify-center shadow-md hover:bg-white cursor-pointer"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center gap-3 text-[10.5px] font-sans uppercase tracking-[0.2em] text-[#9E6E58] font-semibold">
                <span>{activePost.category}</span>
                <span>•</span>
                <span>{activePost.readTime}</span>
              </div>

              <h3
                style={{
                  fontFamily:
                    'var(--font-playfair), "Playfair Display", Georgia, serif',
                }}
                className="text-2xl sm:text-3xl font-light text-neutral-950 leading-tight"
              >
                {activePost.title}
              </h3>

              <div className="space-y-4 text-sm font-sans font-light text-neutral-700 leading-relaxed">
                {activePost.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-neutral-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  className="px-4 py-2 text-[11px] font-sans font-semibold uppercase tracking-wider text-neutral-600 hover:text-neutral-900 cursor-pointer"
                >
                  Close
                </button>
                <Link
                  href={activePost.cta.href}
                  onClick={() => setActivePost(null)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-neutral-950 hover:bg-[#9E6E58] text-white text-[11px] font-sans font-semibold uppercase tracking-[0.16em] transition-colors"
                >
                  <span>{activePost.cta.label}</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
