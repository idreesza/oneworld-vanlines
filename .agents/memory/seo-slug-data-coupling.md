---
name: SEO slug/data coupling (city & service pages)
description: Dynamic location/service pages must have a data entry per sitemap URL; unknown slugs must 404+noindex, never fall back to a default entry. Also covers redirects for old/404 slugs.
---

# Redirects for old / 404 URLs (GSC fixes)
Old URLs (previous-site `--` double-dash blog slugs, renamed pages like `/our-gallery`,
`/instant-moving-cost-estimates`) are redirected via client-side wouter `<Redirect>` in App.tsx —
there is NO server for true 301s on this static SPA deploy, so these are soft client redirects.
**Place specific `/blog/<old-slug>` redirects BEFORE the `/blog/:slug` catch-all in the Switch**
or they get shadowed. Redirect routes are intentionally NOT prerendered. BlogPost returns
`noIndex` for unknown slugs. www→non-www and http→https redirects are deployment/DNS-level
(Replit domain settings), NOT fixable in app code — report them rather than attempting a code fix.

# Dynamic slug pages must not fall back to default content

`CityLanding` (`/locations/:city`) and `ServiceDetail` (`/services/:type`) previously did
`data[slug] ?? data.<default>` and set a **self-referential canonical** (`/locations/${slug}`).
For any slug missing from the data object (but present in `sitemap.xml` and footer/Home/Areas
links), the page rendered the default entry's content (Carrollton / residential) under the
*missing slug's own canonical*.

**Why this matters:** That produced many URLs serving identical content under distinct
canonicals — classic duplicate content. Google Search Console showed indexed pages collapsing
(~34 → 2 over ~2 months) with "Crawled – currently not indexed", "Soft 404", "Duplicate", and
"Alternate page with proper canonical tag". The site was effectively deindexed.

**How to apply:**
- Every `<loc>` in `public/sitemap.xml` and every internal link to `/locations/*` or
  `/services/*` MUST have a matching key in the page's data object (`cityData` / `serviceData`).
  Verify with a slug-vs-data diff after adding any location/service.
- Unknown slugs must render `NotFound` (which carries `<meta name="robots" content="noindex">`),
  not a default entry. Keep the `if (!entry) return <NotFound/>;` guard **after** all hooks to
  respect rules-of-hooks (the route component stays mounted across slug changes).
- Watch the grep trap: hyphenated keys are quoted (`"fort-worth":`), so a pattern like
  `^\s{2}[a-z]` silently misses them — you can wrongly conclude a city is "missing" and add a
  duplicate key. Always include the quoted form when listing keys.

# Static canonical in index.html poisons every CSR route
`index.html` had a hard-coded `<link rel="canonical" href=".../" />` (plus static `og:url`/
`twitter:url` → "/"). In a CSR SPA, react-helmet-async does NOT remove static `<link
rel="canonical">` it didn't create — so pages that set their own canonical ended up with TWO
canonicals, and the ~12 public pages that set none inherited canonical="/" → Google folded them
into the homepage ("Alternate page with proper canonical tag" / not indexed).

**Fix applied:** removed the static canonical + og:url + twitter:url from `index.html`, and added
`<SeoHead>` (per-page title/description/canonical) to every public page. Kept static
title/description/OG-image as no-JS homepage defaults (helmet dedupes those by name/property).

**How to apply:** never put a fixed page-identity tag (canonical, og:url) in the SPA shell —
those must be per-route. Any new public route MUST render `SeoHead` with its own `canonical`.
Pages listed in `sitemap.xml` must be indexable (don't `noIndex` a sitemap URL — that creates a
"Submitted URL marked noindex" error). Legal pages (privacy/terms/cookies) are in the sitemap, so
they get self-canonical, not noindex.

# Prerendering — now implemented
The "no prerendering/SSR" risk noted historically has been ADDRESSED: public routes are now
prerendered to static HTML at build time. See `oneworld-prerender-ssg.md` for the architecture,
constraints, and the one remaining gap (`/blog/:slug` not yet prerendered — needs build-time DB).
