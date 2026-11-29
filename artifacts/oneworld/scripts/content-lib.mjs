// Shared loaders for the static site content (blog posts + FAQs).
//
// src/data/content/blog_posts.json and faqs.json are the single source of
// truth. There is no database: the build reads these files to prerender pages,
// generate the sitemap and Vercel routes, and write the small JSON files the
// browser loads (see gen-content.mjs). Edit the JSON and redeploy to publish.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(__dirname, "..");
export const contentDir = path.join(root, "src", "data", "content");
export const blogJsonPath = path.join(contentDir, "blog_posts.json");
export const faqJsonPath = path.join(contentDir, "faqs.json");
export const blogRedirectsPath = path.join(root, "src", "data", "blog-redirects.json");

export const PAGE_SIZE = 9;

// Published posts in the API shape (camelCase), in source-file order.
export function loadBlogPosts() {
  const raw = JSON.parse(fs.readFileSync(blogJsonPath, "utf-8"));
  return raw
    .filter((p) => p.published_at && !p._redirect_to)
    .map((p, i) => ({
      id: i + 1,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      content: p.content,
      category: p.category,
      tags: p.tags ?? [],
      featuredImage: p.featured_image ?? null,
      isFeatured: p.is_featured ?? false,
      metaTitle: p.meta_title ?? null,
      metaDescription: p.meta_description ?? null,
      publishedAt: p.published_at ?? null,
      createdAt: p.created_at ?? p.published_at,
      updatedAt: p.updated_at ?? p.published_at,
    }));
}

// FAQs in the API shape, ordered by sort_order (stable for ties).
export function loadFaqs() {
  const raw = JSON.parse(fs.readFileSync(faqJsonPath, "utf-8"));
  return raw
    .map((f, i) => ({
      id: i + 1,
      question: f.question,
      answer: f.answer,
      category: f.category,
      sortOrder: f.sort_order ?? 0,
      createdAt: "2024-01-01T00:00:00.000Z",
    }))
    .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
}

export function loadBlogRedirects() {
  return JSON.parse(fs.readFileSync(blogRedirectsPath, "utf-8"));
}

// Category display name -> URL slug (same logic as Blog.tsx).
export function categoryToSlug(name) {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

// Categories derived from published posts, most posts first.
export function buildCategories(posts) {
  const catMap = new Map();
  for (const p of posts) {
    if (!catMap.has(p.category)) {
      catMap.set(p.category, { name: p.category, slug: categoryToSlug(p.category), postCount: 0 });
    }
    catMap.get(p.category).postCount++;
  }
  return Array.from(catMap.values()).sort((a, b) => b.postCount - a.postCount);
}

// Every blog archive URL (category hubs + paginated pages), derived from posts.
export function blogArchiveRoutes(posts) {
  const categoryRoutes = [];
  const categoryPageRoutes = [];
  for (const cat of buildCategories(posts)) {
    categoryRoutes.push(`/blog/category/${cat.slug}`);
    const pages = Math.ceil(cat.postCount / PAGE_SIZE);
    for (let p = 2; p <= pages; p++) categoryPageRoutes.push(`/blog/category/${cat.slug}/page/${p}`);
  }
  const pageRoutes = [];
  const totalPages = Math.ceil(posts.length / PAGE_SIZE);
  for (let p = 2; p <= totalPages; p++) pageRoutes.push(`/blog/page/${p}`);
  return { categoryRoutes, categoryPageRoutes, pageRoutes };
}
