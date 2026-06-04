---
name: OneWorld blog/FAQ content seeding
description: How SEO blog posts and FAQs are stored and seeded; where the FAQ category filter is hardcoded
---

# OneWorld content (blog posts + FAQs) lives in Postgres, not in code

Blog posts and FAQs are database rows (`blog_posts`, `faqs`), not files. The durable source of truth for the SEO/GEO content is the seed script `scripts/src/seed-content.ts` (run via `pnpm --filter @workspace/scripts run seed:content`).

**Why:** dev and prod each have their own database. Seeding dev does NOT populate prod.
**How to apply:** after deploying, the seed must be run again against the **production** DATABASE_URL for the content to appear live (see the `database` skill). The script is idempotent: blog upserts on `slug`, FAQs upsert by matching `question` text, and `publishedAt` is preserved on conflict so reruns never shift dates.

# FAQ category filter buttons are HARDCODED

The category filter pills on the FAQ page come from a hardcoded `CATEGORIES` array in `artifacts/oneworld/src/pages/public/Faq.tsx`, NOT from the database. Any FAQ whose `category` is not in that array is only reachable under the "All" tab.
**How to apply:** when you add FAQs with a new category, add that category string to the `CATEGORIES` array too. (Blog categories, by contrast, are dynamic — they auto-appear from `useListBlogCategories`.)

# Structured data

`SeoHead` accepts a `schema` prop (object | object[]) rendered as JSON-LD via react-helmet. BlogPost.tsx emits BlogPosting + BreadcrumbList; Faq.tsx emits FAQPage built from a full (unfiltered) faqs query. Because the unfiltered query and the "All" list query share the same query key (`getListFaqsQueryKey({})`), TanStack Query dedupes them — no double fetch on the default view.
