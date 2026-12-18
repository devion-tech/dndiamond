"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Layout from "@/components/layout/Layout";
import {
  fetchBlogs,
  formatBlogDate,
  estimateReadTime,
} from "@/utils/blogApi";
import { FiArrowUpRight, FiClock, FiSearch, FiX } from "react-icons/fi";

const PAGE_LIMIT = 9;

export default function BlogPage() {
  const [blogs, setBlogs] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: PAGE_LIMIT,
    total_pages: 1,
  });
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    fetchBlogs({
      page,
      limit: PAGE_LIMIT,
      search: debouncedSearch,
    })
      .then(({ blogs: items, pagination: meta }) => {
        if (!active) return;
        setBlogs(items);
        setPagination(meta);
        setError("");
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Unable to load journal articles right now.");
        setBlogs([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, debouncedSearch, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  };

  const categories = React.useMemo(() => {
    const set = new Set();
    blogs.forEach((b) => {
      if (b?.category) set.add(b.category);
    });
    return ["all", ...Array.from(set)];
  }, [blogs]);

  const visibleBlogs = React.useMemo(() => {
    if (selectedCategory === "all") return blogs;
    return blogs.filter(
      (b) => (b?.category || "").toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [blogs, selectedCategory]);

  const totalPages = Math.max(1, Number(pagination?.total_pages) || 1);

  return (
    <Layout>
      <div className="w-full bg-white min-h-screen">
        {/* Editorial Hero Header */}
        <section className="w-full bg-[#FAF9F7] border-b border-neutral-200/70 py-12 sm:py-16 lg:py-20">
          <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
            <div className="max-w-3xl space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-2.5">
                <span className="inline-block w-5 h-px bg-[#9E6E58]" />
                <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.28em] text-[#9E6E58]">
                  The Atelier Journal
                </span>
              </div>
              <h1
                style={{
                  fontFamily:
                    'var(--font-playfair), "Playfair Display", Georgia, serif',
                }}
                className="text-2xl sm:text-4xl lg:text-5xl font-light text-neutral-950 tracking-tight leading-[1.15]"
              >
                Stories, Guides &amp; Diamond Insights
              </h1>
              <p className="text-xs sm:text-sm md:text-base font-sans font-light text-neutral-600 leading-relaxed max-w-2xl">
                Explore expert perspectives from our Hong Kong gemologists on
                natural and lab-grown diamonds, certification standards, and
                bespoke fine jewelry craftsmanship.
              </p>
            </div>

            {/* Search & Category Controls */}
            <div className="mt-8 pt-6 border-t border-neutral-200/75 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative w-full md:max-w-md">
                <FiSearch className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search articles, diamonds, guides..."
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-neutral-200 rounded-full text-xs sm:text-sm font-sans text-neutral-900 placeholder-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-900 cursor-pointer"
                  >
                    <FiX className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-4 py-2 rounded-full text-[10.5px] font-sans font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer border ${
                        active
                          ? "bg-neutral-950 text-white border-neutral-950"
                          : "bg-white text-neutral-700 border-neutral-200 hover:border-neutral-900"
                      }`}
                    >
                      {cat === "all" ? "All Articles" : cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Blog Grid Section */}
        <section className="py-12 sm:py-16 lg:py-20">
          <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
            {/* Results meta */}
            {!loading && !error && (
              <div className="flex items-center justify-between pb-6 text-[11px] font-sans uppercase tracking-[0.18em] text-neutral-500">
                <span>
                  {pagination?.total || visibleBlogs.length}{" "}
                  {(pagination?.total || visibleBlogs.length) === 1
                    ? "Article"
                    : "Articles"}
                  {debouncedSearch ? ` for "${debouncedSearch}"` : ""}
                </span>
                {totalPages > 1 && (
                  <span>
                    Page {page} of {totalPages}
                  </span>
                )}
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="bg-[#FAF9F7] border border-neutral-200/70 rounded-[12px] overflow-hidden animate-pulse"
                  >
                    <div className="aspect-[16/10] w-full bg-neutral-200/70" />
                    <div className="p-6 space-y-3">
                      <div className="h-3 w-32 bg-neutral-200 rounded" />
                      <div className="h-6 w-4/5 bg-neutral-200 rounded" />
                      <div className="h-4 w-full bg-neutral-200/80 rounded" />
                      <div className="h-4 w-2/3 bg-neutral-200/80 rounded" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="max-w-lg mx-auto text-center py-16 px-6 bg-[#FAF9F7] border border-neutral-200 rounded-2xl space-y-4">
                <p className="text-sm font-sans text-neutral-700">{error}</p>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-[10.5px] font-sans font-semibold uppercase tracking-[0.18em] hover:bg-[#9E6E58] transition-colors cursor-pointer"
                >
                  Retry
                </button>
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && visibleBlogs.length === 0 && (
              <div className="max-w-lg mx-auto text-center py-16 px-6 bg-[#FAF9F7] border border-neutral-200 rounded-2xl space-y-4">
                <h2
                  style={{
                    fontFamily:
                      'var(--font-playfair), "Playfair Display", Georgia, serif',
                  }}
                  className="text-2xl font-light text-neutral-950"
                >
                  No Articles Found
                </h2>
                <p className="text-xs sm:text-sm font-sans font-light text-neutral-600">
                  Try adjusting your search keywords or view all published
                  journal stories.
                </p>
                {(searchInput || selectedCategory !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput("");
                      setDebouncedSearch("");
                      setSelectedCategory("all");
                      setPage(1);
                    }}
                    className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-[10.5px] font-sans font-semibold uppercase tracking-[0.18em] hover:bg-[#9E6E58] transition-colors cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            )}

            {/* Articles Grid */}
            {!loading && !error && visibleBlogs.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {visibleBlogs.map((post) => {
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
                          <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] font-sans text-neutral-500">
                            {dateLabel && <span>{dateLabel}</span>}
                            {dateLabel && <span>•</span>}
                            <span className="inline-flex items-center gap-1">
                              <FiClock className="w-3 h-3" />
                              {readTime}
                            </span>
                          </div>

                          <h2
                            style={{
                              fontFamily:
                                'var(--font-playfair), "Playfair Display", Georgia, serif',
                            }}
                            className="text-xl sm:text-2xl font-normal text-neutral-950 group-hover:text-[#9E6E58] transition-colors leading-snug line-clamp-2"
                          >
                            {post.title}
                          </h2>

                          {post.excerpt && (
                            <p className="text-xs sm:text-sm font-sans font-light text-neutral-600 leading-relaxed line-clamp-3">
                              {post.excerpt}
                            </p>
                          )}

                          {Array.isArray(post.tags) && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {post.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2 py-0.5 rounded-full bg-white border border-neutral-200 text-[9.5px] font-sans uppercase tracking-wider text-neutral-500"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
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

            {/* Pagination */}
            {!loading && !error && totalPages > 1 && (
              <div className="mt-12 pt-8 border-t border-neutral-100 flex items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 rounded-full border border-neutral-200 text-[11px] font-sans font-semibold uppercase tracking-wider text-neutral-800 hover:border-neutral-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const p = idx + 1;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-full text-xs font-sans font-semibold transition-colors cursor-pointer ${
                        page === p
                          ? "bg-neutral-950 text-white"
                          : "border border-neutral-200 text-neutral-700 hover:border-neutral-900"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 rounded-full border border-neutral-200 text-[11px] font-sans font-semibold uppercase tracking-wider text-neutral-800 hover:border-neutral-900 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </Layout>
  );
}
