---
name: OneWorld blog/FAQ content seeding
description: How SEO blog posts and FAQs are stored and seeded; where the FAQ category filter is hardcoded
---

# OneWorld content (blog posts + FAQs) lives in Postgres, seeded from bundled JSON

Blog posts and FAQs are served from DB rows (`blog_posts`, `faqs`). The durable source of truth for blog content is `artifacts/api-server/src/data/blog_posts.json`.

**Blog auto-sync (no manual seed needed):** the blog seed function runs on every API-server startup, upserting active posts by slug AND deleting any DB row whose slug is no longer active in the JSON (retired/redirected/removed). The delete half is required — upsert alone never removes rows for posts dropped from the JSON, so the API would keep serving stale/retired duplicates forever otherwise. Editing/retiring a post = edit JSON + restart (dev) or redeploy (prod); prerender/sitemap read the same JSON directly.
**FAQs** are also auto-synced at API-server startup (seedFaqs upserts by question text; runs alongside seedBlogPosts on boot). No manual prod seed needed — a republish syncs both. Caveat: seedFaqs upserts/updates but does NOT delete rows removed from faqs.json; rewording a question creates a new row and orphans the old one.
**Why:** dev and prod each have their own database; both content types sync at boot on deploy. Verified in-sync against prod replica 2026-08-02.

# FAQ category filter buttons are HARDCODED

The category filter pills on the FAQ page come from a hardcoded array in code, NOT the database. A FAQ whose `category` isn't in that array is only reachable under "All".
**How to apply:** adding a new FAQ category string requires updating that hardcoded array too. (Blog categories, by contrast, are dynamic.)

# Retiring / consolidating duplicate blog posts (dual mechanism)

Retiring a post requires touching TWO places: (1) mark it retired/redirected in the blog JSON so it's excluded from prerender/sitemap/DB-seed and its DB row gets deleted, and (2) add an old-slug → survivor-slug mapping to the frontend's blog-redirects JSON so the old URL actually 302s client-side instead of 404ing.
**Why:** step 1 alone removes the page but a visitor hitting the old URL still 404s; step 2 alone leaves the retired post live and seeded. You need both.
**Chain trap:** redirect targets must be live survivors — if you retire a post that is itself the target of existing redirect entries, repoint those entries to the new final survivor or you create a chain. Also bump the survivor's `updated_at` (sitemap lastmod), fix internal cross-links in other live post bodies/related-post lists, and update any static llms.txt-style file (not auto-generated).
**Verifying it actually took effect:** don't just trust the JSON flags — grep live post bodies for the dead slug, then build+run the API server once against the real DB and confirm `GET /blog/posts` no longer returns it.

# Structured data

JSON-LD schema is emitted per-page (BlogPosting + BreadcrumbList on posts, FAQPage on the FAQ page). The FAQ page's unfiltered and "All"-view queries intentionally share a query key so they dedupe instead of double-fetching.
