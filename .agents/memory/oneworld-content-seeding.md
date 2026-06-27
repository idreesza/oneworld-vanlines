---
name: OneWorld blog/FAQ content seeding
description: How SEO blog posts and FAQs are stored and seeded; where the FAQ category filter is hardcoded
---

# OneWorld content (blog posts + FAQs) lives in Postgres, seeded from bundled JSON

Blog posts and FAQs are served from DB rows (`blog_posts`, `faqs`). The durable source of truth for blog content is `artifacts/api-server/src/data/blog_posts.json`.

**Blog auto-sync (no manual seed needed):** `seedBlogPosts()` in `artifacts/api-server/src/lib/seed.ts` runs on EVERY API-server startup and **upserts every non-retired post by `slug`** from `blog_posts.json` (title/meta/content/tags/publishedAt all refreshed on conflict). So adding/editing a post = edit JSON + restart the API workflow (dev) or redeploy (prod). Prod picks up changes automatically on the next deploy — you do NOT need a manual blog seed run. Prerender + gen-sitemap read the same JSON directly (filter `published_at && !_redirect_to`).
**FAQs** still rely on the separate `scripts/src/seed-content.ts` (`pnpm --filter @workspace/scripts run seed:content`) and must be run against the **production** DATABASE_URL after deploy for FAQ changes to appear live; idempotent (FAQs upsert by `question` text, `publishedAt` preserved).
**Why:** dev and prod each have their own database; blog is auto-handled at boot, FAQs are not.

# FAQ category filter buttons are HARDCODED

The category filter pills on the FAQ page come from a hardcoded `CATEGORIES` array in `artifacts/oneworld/src/pages/public/Faq.tsx`, NOT from the database. Any FAQ whose `category` is not in that array is only reachable under the "All" tab.
**How to apply:** when you add FAQs with a new category, add that category string to the `CATEGORIES` array too. (Blog categories, by contrast, are dynamic — they auto-appear from `useListBlogCategories`.)

# Retiring / consolidating duplicate blog posts (dual mechanism)

To retire a blog post (e.g. consolidating duplicate-topic posts into one survivor) you must touch TWO places:
1. In `artifacts/api-server/src/data/blog_posts.json` set `"_retired": true` + `"_redirect_to": "<survivor-slug>"` on the dead post. The `!p._redirect_to` filter (in prerender, seed.ts, gen-sitemap, gen-rewrites) then excludes it from prerendering, DB seeding, sitemap, and route rewrites.
2. In `artifacts/oneworld/src/App.tsx` add `"<dead-slug>": "<survivor-slug>"` to `BLOG_REDIRECTS` — this client-side `<Redirect>` (SPA) actually sends the old URL to the survivor.

**Why:** step 1 alone just removes the page (old URL would 404 via catch-all); step 2 alone leaves the post still seeded/prerendered. You need both.
**How to apply / chain trap:** redirect targets MUST be live survivors. If you retire a post that is itself the TARGET of existing `BLOG_REDIRECTS` entries, repoint those entries straight to the new survivor — otherwise you create a redirect chain (old → now-retired → survivor). Also: bump the survivor's `updated_at` so sitemap `<lastmod>` (uses `updated_at ?? published_at`) refreshes, fix any internal `/blog/<dead-slug>` cross-links in live post bodies + the hardcoded related-posts list in `BlogPost.tsx`, and update static `public/llms.txt` (NOT auto-generated). Survivors self-canonicalize via BlogPost.tsx; rewrites/sitemap only refresh on republish.

# Structured data

`SeoHead` accepts a `schema` prop (object | object[]) rendered as JSON-LD via react-helmet. BlogPost.tsx emits BlogPosting + BreadcrumbList; Faq.tsx emits FAQPage built from a full (unfiltered) faqs query. Because the unfiltered query and the "All" list query share the same query key (`getListFaqsQueryKey({})`), TanStack Query dedupes them — no double fetch on the default view.
