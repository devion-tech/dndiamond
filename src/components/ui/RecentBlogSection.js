"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { FiArrowUpRight, FiClock } from "react-icons/fi";
import {
  fetchBlogs,
  formatBlogDate,
  estimateReadTime,
} from "@/utils/blogApi";

export default function RecentBlogSection() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBlogs({ page: 1, limit: 3 })
      .then(({ blogs }) => {
        if (active) setPosts(blogs || []);
      })
      .catch(() => {
        if (active) setPosts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (!loading && posts.length === 0) {
    return null;
  }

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
            href="/blog"
            className="inline-flex items-center gap-2 text-[11px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#9E6E58] transition-colors"
          >
            <span>View All Articles</span>
            <span>→</span>
          </Link>
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 pt-8">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-[#FAF9F7] border border-neutral-200/75 rounded-[12px] overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] w-full bg-neutral-200/70" />
                <div className="p-5 sm:p-6 space-y-3">
                  <div className="h-3 w-28 bg-neutral-200 rounded" />
                  <div className="h-5 w-4/5 bg-neutral-200 rounded" />
                  <div className="h-4 w-full bg-neutral-200/80 rounded" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 3-Column Live Blog Grid */}
        {!loading && posts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 pt-8">
            {posts.map((post) => {
              const dateLabel = formatBlogDate(
                post.publishedAt || post.createdAt
              );
              const readTime = estimateReadTime(post.content);
              return (
                <Link
                  key={post._id || post.slug}
                  href={`/blog/${post.slug}`}
                  className="group bg-[#FAF9F7] border border-neutral-200/75 rounded-[12px] overflow-hidden hover:border-neutral-400 hover:shadow-[0_18px_42px_-20px_rgba(0,0,0,0.14)] transition-all duration-300 flex flex-col"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                    {post.coverImage ? (
                      <img
                        src={post.coverImage}
                        alt={post.coverImageAlt || post.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-neutral-200/60 text-xs font-sans uppercase tracking-widest text-neutral-400">
                        DN Diamonds Journal
                      </div>
                    )}
                    {post.category && (
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-black/10 text-[9.5px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-900">
                        {post.category}
                      </span>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-3 text-[10.5px] font-sans text-neutral-500">
                        {dateLabel && <span>{dateLabel}</span>}
                        {dateLabel && <span>•</span>}
                        <span className="inline-flex items-center gap-1">
                          <FiClock className="w-3 h-3" />
                          {readTime}
                        </span>
                      </div>

                      <h3
                        style={{
                          fontFamily:
                            'var(--font-playfair), "Playfair Display", Georgia, serif',
                        }}
                        className="text-xl font-normal text-neutral-950 group-hover:text-[#9E6E58] transition-colors leading-snug line-clamp-2"
                      >
                        {post.title}
                      </h3>

                      {post.excerpt && (
                        <p className="text-xs sm:text-sm font-sans font-light text-neutral-600 leading-relaxed line-clamp-3">
                          {post.excerpt}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-neutral-200/70 flex items-center justify-between text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-900 group-hover:text-[#9E6E58] transition-colors">
                      <span>Read Article</span>
                      <FiArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
