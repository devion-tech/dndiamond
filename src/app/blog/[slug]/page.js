"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import Layout from "@/components/layout/Layout";
import {
  fetchBlogBySlug,
  fetchBlogs,
  formatBlogDate,
  estimateReadTime,
} from "@/utils/blogApi";
import {
  FiArrowLeft,
  FiArrowUpRight,
  FiClock,
  FiShare2,
} from "react-icons/fi";

export default function SingleBlogPage() {
  const params = useParams();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;

  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    Promise.all([
      fetchBlogBySlug(slug),
      fetchBlogs({ page: 1, limit: 4 }).catch(() => ({ blogs: [] })),
    ])
      .then(([article, listRes]) => {
        if (!active) return;
        if (!article) {
          setError("Article not found.");
          setPost(null);
        } else {
          setPost(article);
          setError("");
        }
        const others = (listRes?.blogs || []).filter((b) => b.slug !== slug);
        setRelatedPosts(others.slice(0, 3));
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Unable to load this article.");
        setPost(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, reloadKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setReloadKey((k) => k + 1);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post?.title || "DN Diamonds Journal",
          text: post?.excerpt || "",
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("Article link copied to clipboard");
      }
    } catch {
      // User cancelled share sheet
    }
  };

  const renderContent = (content) => {
    if (!content) return null;
    const isHtml = /<\/?[a-z][\s\S]*>/i.test(content);
    if (isHtml) {
      return (
        <div
          className="prose prose-neutral max-w-none font-sans font-light text-neutral-700 leading-relaxed space-y-5"
          dangerouslySetInnerHTML={{ __html: content }}
        />
      );
    }
    const paragraphs = String(content)
      .split(/\n\s*\n|\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    return (
      <div className="space-y-5">
        {paragraphs.map((para, idx) => (
          <p
            key={idx}
            className="text-sm sm:text-base font-sans font-light text-neutral-700 leading-[1.85]"
          >
            {para}
          </p>
        ))}
      </div>
    );
  };

  return (
    <Layout>
      <div className="w-full bg-white min-h-screen">
        {/* Top Breadcrumb Bar */}
        <div className="border-b border-neutral-100 bg-[#FAF9F7]">
          <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12 py-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[11px] font-sans text-neutral-500 overflow-x-auto whitespace-nowrap">
              <Link href="/" className="hover:text-neutral-950 transition-colors">
                Home
              </Link>
              <span>/</span>
              <Link
                href="/blog"
                className="hover:text-neutral-950 transition-colors"
              >
                Journal
              </Link>
              {post?.category && (
                <>
                  <span>/</span>
                  <span className="text-neutral-700">{post.category}</span>
                </>
              )}
            </div>

            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-800 hover:text-[#9E6E58] transition-colors"
            >
              <FiArrowLeft className="w-3.5 h-3.5" />
              <span>All Articles</span>
            </Link>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-14 sm:py-20 space-y-6 animate-pulse">
            <div className="h-4 w-32 bg-neutral-200 rounded" />
            <div className="h-10 w-4/5 bg-neutral-200 rounded" />
            <div className="h-5 w-2/3 bg-neutral-200/80 rounded" />
            <div className="aspect-[16/9] w-full bg-neutral-200/70 rounded-2xl mt-6" />
            <div className="space-y-3 pt-4">
              <div className="h-4 w-full bg-neutral-200/70 rounded" />
              <div className="h-4 w-full bg-neutral-200/70 rounded" />
              <div className="h-4 w-3/4 bg-neutral-200/70 rounded" />
            </div>
          </div>
        )}

        {/* Error / Not Found State */}
        {!loading && (error || !post) && (
          <div className="mx-auto w-full max-w-lg px-4 py-20 text-center space-y-5">
            <h1
              style={{
                fontFamily:
                  'var(--font-playfair), "Playfair Display", Georgia, serif',
              }}
              className="text-2xl sm:text-3xl font-light text-neutral-950"
            >
              {error || "Article Not Found"}
            </h1>
            <p className="text-xs sm:text-sm font-sans font-light text-neutral-600">
              The journal article you requested may have been moved or is
              currently unavailable.
            </p>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleRetry}
                className="px-6 py-2.5 rounded-full border border-neutral-300 text-[11px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-900 hover:border-neutral-900 cursor-pointer"
              >
                Retry
              </button>
              <Link
                href="/blog"
                className="px-6 py-2.5 rounded-full bg-neutral-950 text-white text-[11px] font-sans font-semibold uppercase tracking-[0.16em] hover:bg-[#9E6E58] transition-colors"
              >
                Back to Journal
              </Link>
            </div>
          </div>
        )}

        {/* Article View */}
        {!loading && !error && post && (
          <article className="py-10 sm:py-14 lg:py-20">
            <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
              {/* Meta & Header */}
              <header className="space-y-4 sm:space-y-5 text-left">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3 text-[11px] font-sans text-neutral-500">
                    {post.category && (
                      <span className="px-3 py-1 rounded-full bg-[#FAF9F7] border border-neutral-200 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9E6E58]">
                        {post.category}
                      </span>
                    )}
                    {(post.publishedAt || post.createdAt) && (
                      <span>
                        {formatBlogDate(post.publishedAt || post.createdAt)}
                      </span>
                    )}
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <FiClock className="w-3.5 h-3.5" />
                      {estimateReadTime(post.content)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-neutral-200 hover:border-neutral-900 text-[10.5px] font-sans font-semibold uppercase tracking-[0.14em] text-neutral-700 transition-colors cursor-pointer"
                  >
                    <FiShare2 className="w-3.5 h-3.5" />
                    <span>Share</span>
                  </button>
                </div>

                <h1
                  style={{
                    fontFamily:
                      'var(--font-playfair), "Playfair Display", Georgia, serif',
                  }}
                  className="text-2xl sm:text-4xl lg:text-5xl font-light text-neutral-950 tracking-tight leading-[1.15]"
                >
                  {post.title}
                </h1>

                {post.excerpt && post.excerpt !== post.content && (
                  <p className="text-sm sm:text-base font-sans font-light text-neutral-600 leading-relaxed border-l-2 border-[#9E6E58] pl-4">
                    {post.excerpt}
                  </p>
                )}
              </header>

              {/* Cover Image */}
              {post.coverImage && (
                <div className="my-8 sm:my-10 aspect-[16/9] w-full rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200/70">
                  <img
                    src={post.coverImage}
                    alt={post.coverImageAlt || post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Article Body */}
              <div className="mt-8">{renderContent(post.content)}</div>

              {/* Tags */}
              {Array.isArray(post.tags) && post.tags.length > 0 && (
                <div className="mt-10 pt-6 border-t border-neutral-200/80 flex flex-wrap items-center gap-2">
                  <span className="text-[10.5px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-400 mr-1">
                    Tags:
                  </span>
                  {post.tags.map((tag) => (
                    <Link
                      key={tag}
                      href={`/blog`}
                      className="px-3 py-1 rounded-full bg-[#FAF9F7] border border-neutral-200 text-[10.5px] font-sans uppercase tracking-wider text-neutral-600 hover:border-neutral-900 transition-colors"
                    >
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}

              {/* Atelier CTA Banner */}
              <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-[#FAF9F7] border border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <span className="block text-[10px] font-sans font-semibold uppercase tracking-[0.24em] text-[#9E6E58]">
                    Hong Kong Central Atelier
                  </span>
                  <h2
                    style={{
                      fontFamily:
                        'var(--font-playfair), "Playfair Display", Georgia, serif',
                    }}
                    className="text-xl sm:text-2xl font-light text-neutral-950"
                  >
                    Looking for Your Ideal Certified Diamond?
                  </h2>
                  <p className="text-xs sm:text-sm font-sans font-light text-neutral-600">
                    Inspect GIA &amp; IGI stones in 360° or schedule a private
                    gemologist consultation.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <Link
                    href="/diamonds"
                    className="px-6 py-3 rounded-full bg-neutral-950 text-white text-[10.5px] font-sans font-semibold uppercase tracking-[0.18em] hover:bg-[#9E6E58] transition-colors"
                  >
                    Explore Diamonds
                  </Link>
                  <Link
                    href="/contact"
                    className="px-6 py-3 rounded-full border border-neutral-300 bg-white text-neutral-900 text-[10.5px] font-sans font-semibold uppercase tracking-[0.18em] hover:border-neutral-900 transition-colors"
                  >
                    Contact Us
                  </Link>
                </div>
              </div>
            </div>

            {/* Related Articles */}
            {relatedPosts.length > 0 && (
              <section className="mt-16 pt-14 border-t border-neutral-100">
                <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 md:px-8 lg:px-10 xl:px-12">
                  <div className="flex items-end justify-between gap-4 pb-8 border-b border-neutral-100">
                    <div>
                      <span className="block text-[10px] font-sans font-semibold uppercase tracking-[0.26em] text-[#9E6E58]">
                        Continue Reading
                      </span>
                      <h2
                        style={{
                          fontFamily:
                            'var(--font-playfair), "Playfair Display", Georgia, serif',
                        }}
                        className="text-2xl sm:text-3xl font-light text-neutral-950 mt-1"
                      >
                        More from The Journal
                      </h2>
                    </div>
                    <Link
                      href="/blog"
                      className="text-[11px] font-sans font-semibold uppercase tracking-[0.18em] text-neutral-800 hover:text-[#9E6E58] transition-colors"
                    >
                      View All →
                    </Link>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 pt-8">
                    {relatedPosts.map((rel) => (
                      <Link
                        key={rel._id || rel.slug}
                        href={`/blog/${rel.slug}`}
                        className="group bg-[#FAF9F7] border border-neutral-200/75 rounded-[12px] overflow-hidden hover:border-neutral-400 transition-all duration-300 flex flex-col"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-neutral-100">
                          {rel.coverImage && (
                            <img
                              src={rel.coverImage}
                              alt={rel.coverImageAlt || rel.title}
                              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                          )}
                          {rel.category && (
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 border border-black/10 text-[9.5px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-900">
                              {rel.category}
                            </span>
                          )}
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                          <div className="space-y-2">
                            <span className="block text-[10.5px] font-sans text-neutral-500">
                              {formatBlogDate(rel.publishedAt || rel.createdAt)}
                            </span>
                            <h3
                              style={{
                                fontFamily:
                                  'var(--font-playfair), "Playfair Display", Georgia, serif',
                              }}
                              className="text-lg font-normal text-neutral-950 group-hover:text-[#9E6E58] transition-colors leading-snug line-clamp-2"
                            >
                              {rel.title}
                            </h3>
                          </div>
                          <div className="pt-2 border-t border-neutral-200/70 flex items-center justify-between text-[10.5px] font-sans font-semibold uppercase tracking-[0.16em] text-neutral-900 group-hover:text-[#9E6E58]">
                            <span>Read Article</span>
                            <FiArrowUpRight className="w-4 h-4" />
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </section>
            )}
          </article>
        )}
      </div>
    </Layout>
  );
}
