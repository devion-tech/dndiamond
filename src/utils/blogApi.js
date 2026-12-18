import { apiRequest } from "@/utils/api";

export async function fetchBlogs({ page = 1, limit = 10, search = "", category = "" } = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (search && search.trim()) {
    params.set("search", search.trim());
  }
  if (category && category.trim() && category !== "all") {
    params.set("category", category.trim());
  }

  const res = await apiRequest(`/api/blog?${params.toString()}`, {
    method: "GET",
  });

  const data = res?.data || {};
  const blogs = Array.isArray(data.blogs)
    ? data.blogs
    : Array.isArray(data)
    ? data
    : [];
  const pagination = data.pagination || {
    total: blogs.length,
    page: Number(page) || 1,
    limit: Number(limit) || 10,
    total_pages: 1,
  };

  return { blogs, pagination };
}

export async function fetchBlogBySlug(slug) {
  if (!slug) throw new Error("Blog slug is required");
  const res = await apiRequest(`/api/blog/${encodeURIComponent(slug)}`, {
    method: "GET",
  });
  return res?.data || null;
}

export function formatBlogDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function estimateReadTime(content = "") {
  const text = String(content).replace(/<[^>]+>/g, " ").trim();
  if (!text) return "1 min read";
  const words = text.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}
