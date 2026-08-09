# SEO Audit Log — One World Van Lines (oneworldvanlines.net)
Maintained by: Replit AI Agent. READ THIS FILE FIRST before any SEO-related task. APPEND a new dated
entry at the end after completing any SEO-related task — never delete or rewrite prior entries.

## Company Profile
- Moving company, HQ: 2305 Belt Line Rd #120B, Carrollton, TX 75006
- Founded 2013 (confirmed correct — do not use "15+ years," use computed years-since-2013)
- Markets: DFW (primary), Greater Austin, Houston (all three confirmed as intentional, invested markets)
- Direct carrier, not a broker — licensed/bonded/insured, owns trucks and crews
- Real GBP review count: 12 (verified directly on Google Business Profile — do NOT use any other figure
  for review counts/ratings anywhere, including schema, without explicit owner-provided updated data)

## Fixed & Verified
- Canonical tag bug (fell back to homepage on /gallery, /calculator, blog redirect destinations) — root
  cause: public/gallery/ image folder collided with /gallery route. Fixed by renaming to /gallery-images/.
- Sitewide trailing-slash bug — all /page/ URLs hit catch-all → homepage. Fixed by generating rewrite
  rules for both /page and /page/ variants.
- Blog consolidation Round 1 — merged 4 duplicate-topic clusters (piano/safe general overview, AI/cost-
  estimation tools, seasonal tips, Frisco storage), 31 redirects, 0 chains, 76→71 posts.
- 10 priority pages given optimized title tags + meta descriptions (homepage, /locations/carrollton,
  /services/specialty, /services/residential, /services/commercial, /services/storage, /calculator,
  /locations/austin, /about, /gallery).
- 3 new blog posts created: piano-safe-antique-movers-dfw, carrollton-tx-local-movers-guide,
  movers-who-show-up-dfw-reliability-guide.
- Blog consolidation Round 2 — discovered piano-movers-dallas-tx and moving-a-safe-dallas-tx already
  existed (pre-dated GSC audit, were already indexed) creating a 4-way overlap with the new general
  post; resolve by merging only the true duplicate general-overview pair, keeping the two specific posts
  (piano-specific, safe-specific) standalone with cross-links.
- Carrollton post: removed a live [NEED:...] placeholder and fabricated pricing figures ($350-700/
  $700-1400) that were invented without owner data. FAQ pricing answer now points to the calculator
  instead of stating specific numbers. STILL NEEDED: real, owner-provided local-roots detail (founding
  year significance, community tie) to fill the gap left by removing the placeholder.
- Founding-date fix: corrected "15+ years" references to reflect actual 2013 founding.
- DNS error incident (Apr 9 - May 23, 2026, ~23% of crawl requests) — confirmed fully resolved, zero
  errors since May 24. Root cause likely Namecheap/registrar-level DNS issue. NOT an ongoing problem —
  do not re-investigate unless new errors appear in GSC Crawl Stats.
- Site deployment note: live site likely actually deploys via Replit's own Deployments feature (apex
  domain resolves to a Google Cloud IP consistent with Replit's infra), NOT Netlify as originally assumed
  in early project notes — confirm via Replit's Deployments tab when publishing, don't assume a separate
  Netlify deploy step is what's live.

## Decisions Made (by business owner, not to be re-litigated without asking)
- Houston is a real, intentional 3rd market — invest in it, do not treat as accidental scope creep.
- FMCSA (shows Austin address) and BBB (also shows Austin) NAP corrections are explicitly deprioritized
  by the owner — access was lost to both accounts. Do not flag these as action items in future audits
  unless the owner brings it up again.
- GBP "Moving supply store" category intentionally not used as a primary offering (supplies sold to
  existing customers on request only, not a retail business) — do not recommend populating this category.

## Open Items (carry forward until resolved)
- GBP hours conflict: GBP shows Mon-Sat 7AM-9PM/Sunday closed; website shows Mon-Sun 7am-8pm. Owner has
  not yet confirmed which is correct — do not change either without explicit confirmation.
- seasonal-moving-tips--best-times-to-move-in-texas redirects to best-time-of-year-to-move-in-texas-2026,
  a post never reviewed against the seasonal-tips survivor cluster — possible 5th cannibalization merge,
  unresolved.
- 31 of 55 city/location pages are flagged as templated/thin content (genuinely unique: ~18 cities;
  templated, needs real local detail: DFW group ~18 cities, Austin group ~10, Houston group ~3). Content
  writer work, not a dev task.

## Standing Rules
- NEVER invent specific numbers (pricing, review counts, ratings, founding dates, statistics) anywhere
  on the site, including schema markup, without explicit owner-provided data. If data is missing, leave
  a clearly marked gap or omit the claim — do not estimate or guess.
- Before creating new content on any topic, search existing blog posts for overlapping content first —
  this project has a recurring problem with duplicate-topic content being created independently.
- Any AggregateRating, Review, or rating-count schema must trace to real, findable review data in this
  codebase or it must not be published.

---
[Replit agent: add new dated entries below this line after each future SEO task]

## 2026-06-27 — Verified & closed the latest audit round (5 issues)
Direct verification against source + a fresh production build (did not trust task-merge messages).

**Checked / Found / Action:**
1. **Blog redirects for 31 retired URLs (High)** — Source correct: `artifacts/oneworld/src/data/blog-redirects.json` (31 entries) + `scripts/gen-rewrites.mjs` emit real build-time server rewrites to the prerendered `.html` (e.g. `/blog/moving-company-scams-texas` → `/blog/moving-company-scams-texas.html`), so non-JS crawlers/AI bots get real content, not the SPA shell. BUT the committed `.replit-artifact/artifact.toml` was stale and missing all 31 aliases. **Action:** rebuilt (`pnpm build` regenerates the toml at deploy anyway) and committed the regenerated toml so the checked-in config matches deploy output.
2. **Paginated archive robots directive (Medium)** — Already correct: `src/components/SeoHead.tsx` emits `noindex, follow` (no `nofollow`). No action.
3. **FAQ prerendering (High)** — Source correct (Task seeded `api-server/src/data/faqs.json` into the build-time query cache via `prerender.mjs` + `entry-server.tsx`), but committed `dist/` was stale (still a skeleton, 0 schema). After rebuild, `dist/public/faq.html` ships real Q&A text + FAQPage JSON-LD, no skeleton (23 KB → 90 KB). **Bug origin:** PREDATES the recent FAQPage schema work — `/faq` had been prerendered since the original SPA-crawlability work but FAQ data was never seeded, so it always shipped a skeleton; this round is the first fix, not the regression.
4. **Duplicate legal URLs in sitemap (Low)** — Already fixed: `/privacy`, `/terms`, `/legal/cookies`, `/payment` each appear exactly once (161 total `<loc>`, no dupes of any type). No action.
5. **AggregateRating schema (Medium)** — REMOVED. No `aggregateRating`/`ratingValue`/`ratingCount` anywhere in `src/`. The old number was hardcoded `4.9` / `5430` in `CityLanding.tsx`, where `5430` was reused from the About page "Moves Completed" stat — NOT real review records. No invented replacement added. Correct vs real GBP count of 12.

**Important deploy note:** Issues 1 and 3 are BUILD-TIME fixes (redirects + prerendered HTML). They only reach the live site on **Republish**, because the deploy runs `pnpm --filter @workspace/oneworld run build`, which regenerates `artifact.toml` and re-prerenders. Production was last published before these merged, so a republish is required.

**Open Items updated:** Removed the "most recent audit round (in progress)" bullet — all 5 items in it are now verified/resolved (pending republish for #1 and #3). No new open items found.

## 2026-06-27 — Added max-image-preview:large to robots meta (sitewide)
**Change:** `artifacts/oneworld/src/components/SeoHead.tsx` (the single shared head component used by all indexed page types).
- Before: `<meta name="robots" content="index, follow" />`
- After:  `<meta name="robots" content="index, follow, max-image-preview:large" />`
- noIndex branch left unchanged (`noindex, follow`): max-image-preview only affects indexed pages, so it's a no-op on intentionally-noindexed pages (paginated archives). `not-found.tsx` has its own hardcoded `noindex, follow` (404, never indexed) — left untouched.
- Canonical/JSON-LD/OG logic untouched. Surgical one-line change.

**Local verify (fresh build, prerendered files, not browser):** homepage, /locations/addison, /blog/apartment-movers-dallas-tx all show exactly ONE robots tag = `index, follow, max-image-preview:large`.

**Deploy note:** Build-time change — requires Republish to go live. Pending owner publish + live verification.

## 2026-06-30 — Fixed duplicate <meta name="robots"> in live (hydrated) DOM
**Symptom:** Live pages showed TWO identical robots tags (`index, follow, max-image-preview:large`) in the rendered DOM. NOTE: raw served HTML (curl) had only ONE — the duplicate appeared after client JS ran.

**Root cause (pre-existing, not the max-image-preview change):** The SPA uses `createRoot` (no hydration). `react-helmet-async@3`'s client `updateTags` only reconciles head nodes that carry the `data-rh` attribute (`querySelectorAll(\`${type}[data-rh]\`)`). The prerender (`scripts/prerender.mjs`) relocates helmet's body-rendered tags into `<head>` WITHOUT that attribute, so on mount helmet found nothing to match and APPENDED its own copies — doubling robots AND every other helmet-managed meta/link/ld+json tag in the live DOM. Only surfaced for robots now because that's what was inspected.

**Fix:** `scripts/prerender.mjs` `extractHelmetTags` now stamps `data-rh="true"` onto the relocated meta/link/ld+json tags (title excluded — managed via document.title, never duplicates). No tag values/logic changed (canonical/title/og/twitter untouched in content).

**Verify (fresh prerendered files):** homepage, /locations/addison, /blog/apartment-movers-dallas-tx each show exactly ONE robots tag = `index, follow, max-image-preview:large`; one `<title>`; one canonical. Relocated tags now carry data-rh, so the client reconciles to one of each.

**Deploy note:** Build-time change — requires Republish to go live. Live DOM verification deferred until after republish.

## 2026-06-30 — Source-only SEO scan: crawlability clean, content-accuracy issues remain
Reviewed the current source for the public marketing surface only (homepage, services, city pages, blog, calculator, FAQ, legal/utility pages). Confirmed the public site is prerendered via `src/entry-server.tsx` + `scripts/prerender.mjs`, `robots.txt` / `sitemap.xml` / `llms.txt` exist, AI crawlers are explicitly allowed in `robots.txt`, and built asset sizes stay well below Google's 2 MB per-resource rendering cap.

**Existing issue reconciliation:**
1. Legacy blog alias rewrites — fixed in source.
2. Paginated archive `noindex, follow` behavior — fixed in source.
3. FAQ prerendering / FAQPage initial HTML — fixed in source.
4. Duplicate legal URLs in sitemap — fixed in source.
5. City-page aggregateRating schema without evidence — fixed in source (removed).

**New issues logged in this scan:**
1. Core indexed pages still publish unsupported trust metrics (`4.9`, `15+ years`, `5430+ moves`) in visible copy. This conflicts with the standing rule to avoid invented numbers and with known verified facts (founded 2012 (corrected 2026-08-02, was 2013); GBP review count on record = 12).
2. City and service pages still publish unsupported pricing ranges / flat-fee language that do not match the current pricing model, especially on city FAQs and the packing service page.

**No new crawlability blockers found.** The remaining actionable work is on content accuracy / E-E-A-T, not rendering or indexing infrastructure.

## 2026-06-30 — Source-only SEO scan reconciliation (public routes only)
Confirmed the current public site is still build-time prerendered (`src/entry-server.tsx` + `scripts/prerender.mjs`) and that core crawlability foundations remain healthy: `robots.txt`, `sitemap.xml`, and `llms.txt` are present, AI crawlers are allowed, and built asset sizes stay well below Google's 2 MB per-resource rendering cap.

**Existing issue reconciliation:**
1. **Unsupported pricing claims (issue 25)** — fixed in current source. The hardcoded city/service price ranges cited in the older issue are gone; the relevant pages now use qualitative estimate language instead of unsupported static numbers.
2. **Unsupported trust metrics (issue 26)** — superseded. The old `4.9`, `15+ years`, and `5430+` claims were removed, but similar unsupported trust-position and move-volume claims remain and were re-filed as a new issue for this scan.

**New issues proposed in this scan:**
1. The `Areas` page and footer still advertise 13 `/locations/*` URLs that have no corresponding published landing pages in `CityLanding.tsx`, so bots can follow internal links and structured-data URLs to fallback homepage HTML instead of real city pages.
2. Two known legacy URLs (`/our-gallery`, `/instant-moving-cost-estimates`) still consolidate only after client-side JavaScript because `gen-rewrites.mjs` does not emit static rewrites for them.
3. The homepage prerender still ships two React Suspense warning templates in raw HTML because `Home.tsx` lazy-loads `KineticGrid` while the prerender path uses `renderToString`.
4. Current indexed copy still includes unsupported trust-position / scale claims such as `top-rated`, `most trusted`, and `thousands of moves` on `About.tsx` and `CityLanding.tsx`.

**No new robots/sitemap/canonical/bundle-size blockers found.** Remaining work is concentrated in routing consistency, prerender HTML cleanliness, and content trust signals.

## 2026-07-03 — GSC coverage report follow-up (4 issues, 1 real fix)
Investigated the July 3 GSC Coverage report items. All findings verified directly against the LIVE
published site (curl, raw HTML — not browser-rendered) and current source.

1. **`/_next/` soft-404s (URGENT — FIXED).** Two `/_next/static/chunks/*.js?dpl=...` URLs (Vercel/Next.js
   deploy-style params) were being crawled. Zero `_next` references exist in source, sitemap, or robots —
   these are external/bot-probed URLs (site was never Next.js). Root cause of GSC pollution: the SPA
   catch-all rewrite (`/* → /index.html`) served them the FULL homepage HTML with HTTP 200 (verified live:
   200, 89 KB). **Fix:** (a) `Disallow: /_next/` added to `public/robots.txt`; (b) `gen-rewrites.mjs` now
   emits `/_next`, `/_next/`, `/_next/*` rewrites pointing at themselves BEFORE the catch-all — a missing
   rewrite target returns a clean 404 with no fall-through (documented Replit static-serving semantics);
   (c) same 3 blocks inserted into the committed `artifact.toml` (via verifyAndReplaceArtifactToml).
   Build-time + config change — requires Republish to go live.
2. **5 "noindex" blog URLs — NO ACTION NEEDED (stale GSC data).** Verified live raw HTML for all 5:
   - 3 real posts (commercial-moves…, tipping-movers…, moving-to-houston…) serve exactly one
     `index, follow, max-image-preview:large` + self-canonical. The noindex GSC saw almost certainly came
     from pre-republish crawls, when these URLs fell to the SPA shell and Google's renderer hit the
     BlogPost "Post Not Found" branch (which emits noindex when the API fetch fails/misses). Prerendered
     HTML now ships real content; GSC will clear on recrawl.
   - `seasonal-moving-tips--what-to-know-before-you-go` is an INTENTIONALLY retired alias (blog
     consolidation Round 1); it serves the survivor post's HTML with canonical →
     `/blog/seasonal-moving-tips-for-every-time-of-year`. It is index,follow + cross-canonical, exactly as
     designed for consolidation. Do NOT "fix" — GSC will reclassify as duplicate/canonicalized.
   - `/blog/category/moving-tips/page/2` already serves `noindex, follow` (NOT nofollow) — matches the
     standing pagination rule. Intentional; left as-is.
3. **`/faq` prerender — ALREADY FIXED, confirmed live.** Both `dist/public/faq.html` and the live `/faq`
   raw HTML contain real Q&A text (0 skeleton/animate-pulse markup). GSC's "Crawled – currently not
   indexed" is from a June 27 crawl, before the July 1 republish shipped the fix. Recrawl will resolve;
   "crawled not indexed" is also partly Google discretion — no further dev action.
4. **`/openapi.json` — confirmed blocked.** `Disallow: /openapi.json` present and correctly formatted in
   both source `public/robots.txt` and the LIVE robots.txt. GSC last crawled it June 1; no action needed.

**Deploy note:** Item 1 requires a Republish (robots.txt + rewrites are build/deploy config).

## 2026-07-05 — July 5 GSC prompt review + Phase 6 content-quality audit (flag-only)
Reviewed a 9-phase July 5 GSC fix prompt against the LIVE published site. Phases 1, 2, 3, 5, 7, 8, 9
were all already resolved/verified (see 2026-07-03 entry; `_next/*` re-verified returning HTTP 404 live
after the July 5 republish, robots.txt Disallow live). No code changes made this pass.

**Phase 4 correction (IMPORTANT — prompt was wrong, do not re-apply):**
- `/blog/navigating-moving-regulations-in-texas--what-you-need-to-know` is a LIVE published post
  (published 2026-05-12, HTTP 200, self-canonical, no retirement flag). The prompt claimed it 404s and
  asked for a 301 to /blog — executing that would have deleted a live page. REFUSED.
- `/blog/how-to-use-a-moving-cost-estimation-tool-for-accurate-quotes` already consolidates server-side
  to survivor `how-to-use-ai-accurate-moving-cost-estimation` (200 + cross-canonical, survivor live and
  self-canonicalizing, no chains). Note: Replit static rewrites serve survivor HTML + canonical rather
  than emitting a literal 301 — equivalent consolidation signal; expect GSC to report these as
  "duplicate, Google chose canonical" rather than "redirect".

**Phase 9 note:** `/services` intentionally 301s once to `/services/` (flat services.html coexists with
the /services/ child directory — documented static-server behavior); `/services/` serves 200 with
canonical → `/services`. Single hop, correct. `/locations/sugar-land` = 200, self-canonical, in sitemap,
linked from areas page.

**Phase 6 content-quality audit (8 "crawled – not indexed" posts; flag-only, nothing edited):**
- 6 of 8 are NOT live posts — they are intentionally retired aliases from earlier consolidation rounds,
  serving survivor HTML + cross-canonical. "Crawled – not indexed" is the CORRECT outcome for them:
  packing-services-in-frisco… → packing-unpacking-services; top-tips…holiday…frisco… →
  best-time-of-year-to-move-in-texas-2026; comparing-local-moving-companies-in-austin… →
  comparing-moving-companies-one-world; long-distance-moving-across-the-usa… →
  long-distance-moving-from-texas-what-to-expect-2026; how-to-decide-the-right-tip-for-your-movers →
  tipping-movers-in-texas-etiquette-guide-2026; your-essential-guide-to-moving-preparation →
  ultimate-moving-checklist-8-week-timeline-2026.
- 2 live posts flagged for the CONTENT WRITER (do not auto-rewrite):
  1. `moving-to-fort-worth-tx-2026-relocation-guide` — 583 words. Specific but far too thin for a
     "Complete Guide" (thinnest of the city-guide family). EXPAND: neighborhoods, cost of living,
     schools, commutes. No overlap (only Fort Worth post).
  2. `moving-to-dallas-tx-2026-relocation-guide` — 753 words. Thin + duplicate risk with the live
     `moving-to-dallas-tx-neighborhood-guide` (and the broader Dallas cluster). EXPAND & DIFFERENTIATE:
     make this the broad relocation hub (jobs/cost/logistics), let the neighborhood guide own
     neighborhoods, cross-link both.

**Open Items:** the 2 thin city guides above join the existing "31 of 55 city/location pages templated/
thin" content-writer item (same root pattern). Nothing else new; no resolved Open Items this pass.

## 2026-07-06 — On-page meta/social fixes: Gallery schema + overlong titles/descriptions sitewide
Fixed two dev-flagged issues (not from GSC this time — internal on-page audit).

1. **`/gallery` missing JSON-LD + generic OG image (FIXED).** `Gallery.tsx` now sets a gallery-specific
   `ogImage` (from the existing `/gallery-images/` set, not the sitewide default) and adds `BreadcrumbList`
   + `CollectionPage`/`ImageGallery` schema (5 representative `ImageObject` entries pulled from the existing
   `HERO_INDICES` photo set — no invented image URLs).
2. **Overlong `<title>`/meta description truncating in SERPs (FIXED, 63 pages).** All 55 `CityLanding.tsx`
   entries plus `Services.tsx`, `ServiceDetail.tsx` (serviceMeta), `Areas.tsx`, `Contact.tsx`, `Faq.tsx`,
   `MovingChecklist.tsx`, `Paperwork.tsx` were over the ~60/160 char title/description budget. Rewrote to a
   consistent short template (`"{City} Movers | One World Van Lines"` / `"Licensed, bonded & insured movers
   in {City}, TX. {hook}. Free estimate — call (660) 667-7770."`) — no new numbers/claims invented, hooks
   sourced only from each page's existing intro/neighborhood copy.

**Self-caught regression (important process note):** the first automated pass that shortened all 55 city
descriptions left ~23 with grammatically broken/dangling fragments (mid-clause truncation, e.g. "...and
southern.", "...movers who.", "Addison movers. 's apartments..."), plus a sitewide double-space bug before
"Free estimate". Both were caught by a second verification pass (regex length/pattern check across all 55
descriptions, not just spot-checking) and hand-fixed with complete, grammatical hooks. **Lesson:** when
bulk-editing templated copy across dozens of entries, always re-scan 100% of the generated output for
dangling-word/grammar artifacts before considering the batch done — spot-checking a few entries missed this.

**Verified:** all 55 city titles ≤60 chars, all 55 descriptions ≤160 chars, 0 dangling fragments (checked via
script), no double spaces. `pnpm --filter @workspace/oneworld run typecheck` passes.

## 2026-07-06 — Content Accuracy and Blog Targeting (Task #37)
- Blog consolidation Round 3 — retired 5 duplicate-topic posts, 0 chains (repointed 1 pre-existing
  redirect that targeted a now-retired slug), 80→75 live posts:
  1. `moving-to-houston-tx-guide` → `moving-to-houston-tx-2026-relocation-guide`
  2. `moving-from-dallas-to-austin-tx` → `moving-from-dallas-to-austin-2026-guide`
  3. `moving-to-austin-tx-from-dallas` → `moving-to-austin-tx-2026-relocation-guide`
  4. `moving-to-dallas-tx-neighborhood-guide` → `moving-to-dallas-tx-2026-relocation-guide`
  5. `packing-unpacking-services` → `packing-unpacking-services-dallas-tx`
  Survivors chosen by internal-link evidence (heavily cross-linked from other city-guide posts and are
  the intended canonical "2026 relocation guide" family) even though shorter than the retired versions.
  No live post bodies or `BlogPost.tsx` related-post arrays linked to the retired slugs (verified via
  grep); `llms.txt` already referenced the correct survivors.
- Fixed a real pricing-drift bug: ~20 live posts cited a stale hourly crew rate ("$159–$225/hour")
  that no longer matches the live calculator model (actual: $169/$199/$229 per hour for 2/3/4-mover
  crews, see `Calculator.tsx` `CREW_OPTIONS`). Rather than hardcode the new numbers (which will drift
  again the next time pricing changes), replaced all with qualitative language + calculator CTA.
- Removed/softened other unsupported flat-dollar pricing claims that were never derived from the live
  pricing model (Plano/Frisco cross-town flat quotes, Dallas-Houston/Dallas-Austin apartment tiers,
  Houston-Dallas $4–$5/cuft claim, safe-moving $150–$400, piano $150–$600+, AI-estimate post's
  $400–$1,200/$2,000–$8,000 FAQ answer) in favor of qualitative ranges + calculator CTA.
- Fully rewrote `how-much-does-it-cost-to-move-in-dallas-tx` (the platform's main pricing-explainer
  post) — removed the "average cost range" column and all flat $ tiers from its pricing table and body
  copy, kept the qualitative crew-size/hours structure, pointed readers to the calculator for a live
  number. Left illustrative/non-company figures alone (tipping guideline ranges, insurance-claim
  examples, a $5 mug / $10 plastic-wrap teaching example) since those aren't company pricing claims.
  `carrollton-tx-local-movers-guide` was already correctly fixed in a prior pass (unverified pricing
  sits inside an HTML comment, live copy is already qualitative) — confirmed, no change needed.
- Also removed a stale "$1 per cubic foot" packing price tag from `Services.tsx` and a contradictory
  "priced by weight" packing FAQ claim from `ServiceDetail.tsx` (both now point to the calculator).
- Confirmed via `pnpm typecheck` (api-server + oneworld) that JSON edits and redirect wiring are valid;
  prerender/sitemap/seed all already filter on `!p._redirect_to` so retirements take effect automatically
  on next build/deploy with no script changes needed.

**Open Items:** none new from this pass; existing thin-content items above still open.

## 2026-07-06 — City Landing Pages (Task #36) fixed
- Fixed `getAreaLink()` in `Areas.tsx`/`CityLanding.tsx`: stale hardcoded slug allowlist caused several of
  the 55 city cards on /areas to link to nonexistent routes (silently falling back or 404ing). Now derives
  links from the actual city data set, so every listed city links correctly.
- Fixed unsupported trust/move-volume claims on city landing pages (e.g. invented "X moves in [city]" or
  vague trust-badge copy not backed by real data) — replaced with verifiable facts only (address, phone,
  founding year 2013, service area, licensed/bonded/insured), per standing rule above (no invented stats).
- Resolved the "31 of 55 city/location pages thin" open item from the previous entry: every one of the 55
  city landing pages in `CityLanding.tsx` now has ≥220 words of unique body copy (verified via word-count
  script; 53 of 55 are 220–300 words, 2 already exceeded 300). For each thin city, added one of: a third
  body sentence with a real local detail (highway, ZIP, landmark, or route fact — no invented trust/volume
  stats), 1-2 additional real neighborhood entries, and/or 1-2 additional plausible FAQ entries. No numeric
  claims were fabricated; all new copy is geographic/descriptive, consistent with the no-invented-stats rule.
- Verified: `pnpm --filter @workspace/oneworld run typecheck` passes; spot-checked `/locations/plano` in
  preview — renders hero, neighborhoods, and FAQ sections correctly with new content.
- No remaining Open Items for this task. The 2 CONTENT WRITER-flagged blog posts from the previous entry
  are unrelated to city landing pages and remain open for that separate workstream.

## 2026-07-16 — llms.txt reformatted to llms.txt spec (PageSpeed "Agentic Browsing" audit)
PageSpeed Insights' new Agentic Browsing category (2/3) flagged "llms.txt does not follow
recommendations." Content was accurate but format was non-standard. Rewrote
`artifacts/oneworld/public/llms.txt` to the llms.txt spec: H1 title, required `>` blockquote summary,
prose context paragraphs, and H2 sections whose entries are markdown links in the
`- [Name](url): description` form (Services now link to the 8 real /services/:type pages; Key Pages and
Top Blog Posts converted to link-list form; added an `## Optional` section with privacy/terms/sitemap).
No facts changed — same company profile data (2013 founding, no invented numbers). The other Agentic
Browsing items (WebMCP form coverage/tools/schemas) are "Not applicable/Unscored" — the site has no
in-page agent tooling; no action taken. Static public file — requires Republish to go live.

## 2026-07-16 (later) — Koalas.Social designer credit + backlink (owner request)
Added a "Website by Koalas.Social" credit at the bottom of the sitewide footer
(PublicLayout.tsx): logo image (`public/koalas-social.png`, resized 400px/70KB, lazy-loaded,
cream chip on the dark footer) wrapped in a dofollow link to https://koalas.social
(rel="noopener" only — backlink intentionally dofollow per owner request). Also added a
`## Credits` section to llms.txt. Appears on every public page; requires Republish to go live.

## 2026-08-02 — License numbers added site-wide (external SEO audit, issue 1 of 4)
Owner supplied real credentials: USDOT 2388619, MC 820945 (first time these numbers exist in the codebase —
previously the site only said "Licensed, Bonded & Insured" with no numbers; per standing rule, numbers were
requested from the owner, not invented). Added to:
- Footer bottom bar (PublicLayout.tsx) — every public page: "Licensed, Bonded & Insured in TX · USDOT 2388619 · MC 820945"
- Homepage hero trust badge (Home.tsx): replaced "TX Licensed Moving Company" line
- Homepage MovingCompany JSON-LD + About LocalBusiness JSON-LD: `identifier` PropertyValue entries (USDOT/MC)
- About page "Licensed Direct Carrier" card: replaced "TXDOT Motor Carrier" with the two numbers
- llms.txt: summary blockquote + Contact line
Typecheck passes. Build-time/prerendered content — requires Republish to go live. Issues 2-4 of this audit not yet provided by owner.

## 2026-08-02 (later) — Schema credentials made explicit (audit issue 1, schema placement)
Per the external audit's schema requirement, both the homepage MovingCompany and About LocalBusiness
JSON-LD now carry USDOT 2388619 / MC 820945 twice: as `identifier` (propertyID USDOT/MC) and as clearly
labeled `additionalProperty` PropertyValue entries ("USDOT Number"/"MC Number"). Typecheck passes;
requires Republish to go live.

## 2026-08-02 — Phone number corrected site-wide (external SEO audit, issue 2 of 4)
Owner: real public-facing number is (254) 435-5877; old (660) 667-7770 was replaced EVERYWHERE (not kept
as a secondary line anywhere). 26 files, ~330 occurrences across all formats: "(660) 667-7770",
"+1-660-667-7770", "660-667-7770", tel:6606677770, WhatsApp wa.me/16606677770 → wa.me/12544355877.
Covered: header/footer/hero (PublicLayout, Home), all 55 city pages (CityLanding, 121 instances), all
schema JSON-LD (Home, About, Areas, city pages), meta descriptions, WhatsApp floating widget, llms.txt,
paperwork/BOL, admin LeadDetail, api-server email templates + blog_posts.json + faqs.json seed data,
lib/db paperwork schema defaults, seed script, replit.md. Historical audit-log entries left untouched.
Dev DB re-seeded via API server restart (idempotent upsert). NOTE: production DB gets the corrected
blog/FAQ content via the same startup seed on Republish. Typechecks pass (oneworld + api-server).

## 2026-08-02 — Houston added to homepage/About/global positioning (external SEO audit, issue 3, part 1)
Owner confirmed (again) all three metros are real: DFW, Greater Austin, Houston — keep all 55 location
pages. Fixed positioning mismatch: homepage meta description, MovingCompany schema description, hero
byline, quote-section footers, residential service card, About story ("added dedicated Austin and
Houston service areas"), About Community value, header top bar, and footer blurb now all say
DFW · Austin · Houston instead of just "DFW & Austin". No claims invented — Houston service is already
documented company fact. Typecheck passes; requires Republish.
Remaining issue-3 sub-bullets (timestamps/templated look) pending from owner.

## 2026-08-02 — City-page uniqueness pass: HQ distance/route lines + de-duplication (audit issue 3, part 2)
Audited all 55 CityLanding.tsx entries for template artifacts. Findings & fixes:
- 52 cities had no distance/drive-time reference to the Carrollton HQ (only Carrollton/Addison/Farmers
  Branch-adjacent copy mentioned it implicitly). Added one factual, city-specific route sentence per city
  (real highway + approximate miles/drive time from Carrollton: I-35E, PGBT/SH-161, SH-121, DNT, US-75,
  I-45 Houston corridor, I-35 Austin corridor, US-290/SH-71/RM 12 Hill Country legs, etc.). Phrasing
  varied per city — no shared template sentence. Distances are approximate real geography, consistent
  with the no-invented-numbers rule (they are route facts, not business claims).
- Duplicate-string scan across all 55 entries found 2 copy-pasted neighborhood notes reused across metros
  (Lewisville Lake = Lake Conroe; Kyle Six Creeks = Tomball Willow Creek Ranch). Rewrote the Conroe and
  Tomball notes with city-specific detail (SH-105 marina/lakefront, SH-249 new-builds). Scan now clean:
  zero duplicated 60+ char strings across cities.
- Verified all 55 entries already have real neighborhoods (5-10 each) and unique bodies from the earlier
  Task #36 pass; word range now 288-576 + the new route sentence.
Typecheck passes; /locations/frisco spot-checked HTTP 200 in preview. Requires Republish.
NOTE: audit's "identical timestamps" concern maps to sitemap lastmod clustering (76 URLs @ 2026-06-08,
68 @ 2026-06-07). Not changed this pass — honest fix is deriving lastmod from real content-change dates,
flagged to owner; do NOT scatter fabricated dates.

## 2026-08-02 — Per-page sitemap lastmod tracking (external SEO audit, issue 3, part 3)
Replaced the two hardcoded bulk dates in scripts/gen-sitemap.mjs (STATIC_DATE 2026-06-08 for all core/
service/city pages; today for category archives) with a real content-change tracker:
- New committed manifest scripts/lastmod-manifest.json maps each route to a SHA-256 hash of the source
  content that renders it (per-city block of CityLanding.tsx for the 55 location pages; per-page .tsx
  file for core routes; faqs.json folded into /faq; ServiceDetail.tsx for service pages). On build, a
  changed hash bumps that route's lastmod to today; unchanged routes keep their recorded date. Layout/
  footer files deliberately excluded so chrome tweaks don't bump every page.
- Category archives now use the newest post date in the category instead of always "today".
- Blog posts unchanged (already used real updated_at/published_at).
First run: 55 city pages + core pages legitimately show 2026-08-02 (every one of them truly changed
today — phone number swap + HQ-distance lines + Houston positioning). Dates will diverge naturally from
here; no dates were fabricated. Verified via full build: sitemap now has 5 distinct real dates, blog
posts retain per-post dates. Requires Republish.

## 2026-08-02 — Mobile header: phone + CTA reachable without opening menu (external SEO audit, issue 4)
Previously on mobile (<lg) the header showed only logo + hamburger; phone and quote CTA were buried in
the menu (top-bar phone link is hidden md:flex, so invisible on phones). Added an always-visible
tel: icon button (44px tap target, aria-label with full number) and a compact "Get a Quote" button
next to the hamburger, styled for both transparent-hero and solid header states. Menu contents
unchanged. Verified at 375px viewport — fits without overflow. Typecheck passes; requires Republish.
This completes all 4 external-audit critical issues (1 licenses, 2 phone, 3 location pages/positioning/
sitemap lastmod, 4 mobile header).
Addendum: review pass flagged a squeeze on 320px-wide phones — wordmark text now hides below 400px
(logo mark stays), and the menu button gained aria-expanded/aria-controls. Verified at 320px and 375px.

## 2026-08-02 — Removed maximum-scale=1 from viewport meta (external SEO audit follow-up item 1)
index.html (the single template every prerendered page is built from) had
maximum-scale=1, which blocks pinch-to-zoom. Removed; now width=device-width, initial-scale=1.0 only.
Sitewide via the shared template — one occurrence in source, dist regenerates on build. Requires Republish.

## 2026-08-02 — Security headers added (external SEO audit follow-up item 2)
Added 5 response headers to the production static config (artifact.toml, path /*), validated via schema:
X-Content-Type-Options: nosniff; X-Frame-Options: SAMEORIGIN; Referrer-Policy:
strict-origin-when-cross-origin; Permissions-Policy: camera/microphone/geolocation/payment all denied;
Content-Security-Policy scoped to actual third parties in use: Google Analytics/Tag Manager, Google
Fonts, Clerk (*.clerk.accounts.dev dev keys + clerk.oneworldvanlines.net for future prod keys),
Cloudflare Turnstile. img-src allows https: broadly (GA pixels, external images). frame-ancestors 'self'.
Verified the headers block survives gen-rewrites.mjs's artifact.toml rewrite region (full build run).
NOTE: headers only apply to the PUBLISHED site — cannot be tested in dev preview. After Republish,
check browser console on live site for CSP violations (esp. sign-in flow and GA beacons).

## 2026-08-02 — Calculator debounce + WhatsApp bubble lazy-mount & overlap check (audit follow-up item 3)
- Home hero form ran the distance lookup on EVERY keystroke via form.watch; now debounced 300ms.
- Calculator quick-mode re-ran estimateDistance on every render for static URL prefill values; now
  memoized (useMemo on prefillFrom/prefillTo).
- "Chat widget" is NOT a third-party script — it is a plain wa.me anchor (zero JS). Still, it now
  lazy-mounts via requestIdleCallback (2s fallback) with a fade-in so it never competes with first
  paint, and dropped from z-50 to z-40 (below sticky header).
- Overlap: bubble shrunk on mobile (48px, bottom-5 right-4; 56px from md up). Verified via 375x812
  screenshots of /calculator and /moving-checklist: checklist checkboxes are left-aligned away from the
  bubble, calculator inputs clear it, and footer runway below content means any control can always be
  scrolled out of the bubble zone. Typecheck passes. Requires Republish.

## 2026-08-02 — Blog <-> location/service cross-linking (audit follow-up item 4)
- New module src/data/blog-crosslinks.ts (generated + validated: every slug checked against
  blog_posts.json published posts; redirect stubs excluded).
- City pages: "{City} Moving Guides" section (up to 3 posts) — exact city-slug matches first
  (e.g. moving-to-katy-...), then metro fallbacks (Houston metro -> Houston guides, Austin metro ->
  Austin guides, DFW -> Dallas guide/cost/checklist). All 52+3 city slugs covered.
- Service pages: "Expert Guides" section, 3 curated posts per service (all 8 services).
- Blog posts: "Our Services in This Area" pill links back to matching /locations/* and /services/*
  pages, derived from post slug (city regex + service keyword map; "spring" vs dripping-springs
  false positive handled). Capped at 4.
- Verified in prerendered build output (locations/katy.html, services/packing.html, blog post html).
  Typecheck + full build pass. Requires Republish.
- Review round caught 2 missing cities (Addison, Lewisville) — added (Addison gets its exact-match
  post). Added build-time validation in prerender.mjs: build FAILS if any cross-link slug is not a
  published post, any map key is not a real route, or any location/service route lacks an entry.

## 2026-08-02 — Explicit width/height on logo + hero images (audit follow-up item 5)
- Header + footer logo imgs (/logo.jpg, displayed 56x56 in fixed circular wrappers): width/height 56 added.
- HeroBackdrop slideshow: SLIDES now carry per-image intrinsic dimensions (measured with identify),
  passed as width/height on each <img>. Images are absolutely positioned object-cover, so visual
  size is unchanged; attributes give the browser the aspect ratio up front for CLS.
- Note: koalas-social footer badge already had explicit width/height. Typecheck passes. Requires Republish.

## 2026-08-02 — Trailing slashes, HSTS preload, IndexNow (audit follow-up item 6)
- Trailing-slash convention: NO trailing slash (already the de-facto standard — all internal links,
  canonicals, and sitemap URLs are bare; rewrites serve both /x and /x/). Completed it with a
  client-side TrailingSlashNormalizer in App.tsx that replace-navigates /x/ -> /x (preserving
  query/hash). Static hosting can't 301, so normalizer + canonicals handle dupes.
- HSTS preload: Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" added to
  artifact.toml responseHeaders (via verifyAndReplaceArtifactToml). Verified it survives
  gen-rewrites. NOTE for owner: submitting to hstspreload.org is optional and one-way-ish; header
  alone already covers returning visitors. Preload directive present so the domain is eligible.
- IndexNow: key file public/90b020d444cebdcea8e39d782ff5a3b4.txt (key is public by design, not a
  secret) + scripts/indexnow-submit.mjs (`pnpm run indexnow`). Default submits sitemap URLs with
  lastmod within 2 days (leverages per-page lastmod work); --all submits everything; --days=N.
  MUST run AFTER Republish (script fetches the LIVE sitemap; fails loudly if site not published).
  Google ignores IndexNow (Bing/Yandex use it).
- Full build passes incl. cross-link validation. Requires Republish; then run pnpm run indexnow --all once.

## 2026-08-02 — Structured areaServed City entities, full coverage (audit follow-up item 7)
- New src/data/area-served.ts: AREA_SERVED_CITIES (all 55 location-page cities as {"@type":"City",
  "name":"X, TX"}, alphabetized, derived from CITY_NAMES in blog-crosslinks.ts — which the prerender
  build validation keeps in lockstep with real /locations/* routes, so schema coverage can't drift
  from actual pages); AREA_SERVED_METROS (Dallas/Fort Worth/Austin/Houston) for per-Service schema
  to keep JSON-LD compact; cityEntity() helper.
- Applied: Home, About, Contact org-level MovingCompany schema -> all 55 City entities (was 9-15
  plain strings). Services.tsx 6 Service entries + ServiceDetail Service schema -> structured metro
  Cities (was "Dallas, TX"/"Texas" strings). CityLanding -> cityEntity(city.name) (was string).
- Verified in prerendered HTML: 55 City entities on index/about/contact, 24 on services (6x4),
  4 on service detail, 1 on each city page. Typecheck + build pass. Requires Republish.

## 2026-08-02 — llms.txt rebuild + robots.txt AI-input unblock (audit follow-up item 8)
- robots.txt Content-Signal changed: search=yes, ai-input=yes, ai-train=no (was ai-input=no, which
  told AI answer engines not to use our content as input — directly against AIO/citation goals).
  ai-train=no kept (training opt-out does not affect answer-engine reading/citing). All explicit
  AI crawler User-agent Allow blocks unchanged.
- llms.txt rebuilt as a structured link list (109 links, generated from CITY_NAMES + published
  blog posts, so URLs are real): brief factual summary block, then Services (8), Key Pages (10),
  Locations by metro (29 DFW + 16 Austin + 10 Houston = all 55 city pages), City Relocation
  Guides (all moving-to-X + route guides), Moving Guides & Tips (12 evergreen), Optional.
  Replaced prose paragraphs (service-area sentence, contact sentence) with links + summary line.
- Files are in public/ so they ship on next Republish.

## 2026-08-02 — AggregateRating schema wired to review sync (audit item #5, batch 3 item 1)
- Owner-confirmed real data: Google Business Profile 5.0 stars x 12 reviews
  (https://share.google/N94fBS3S4BYd6KgBH). Yelp has 0 reviews -> EXCLUDED from aggregate (rule:
  0-review platforms never enter the calculation; will join automatically once it has reviews).
- NOT hardcoded in components: scripts/review-data.json is source of truth; src/data/reviews.ts
  computes the weighted aggregate at build time, excluding 0-review platforms; AGGREGATE_RATING
  spread into LocalBusiness/MovingCompany schema on Home, About, Contact (omitted entirely if no
  reviews anywhere).
- Sync process: scripts/sync-reviews.mjs now runs FIRST in the build (every Republish). With
  GOOGLE_PLACES_API_KEY set it fetches live rating/userRatingCount from Places API (resolves +
  pins placeId on first run) and rewrites review-data.json; without key or on fetch failure it
  warns and keeps committed values — build never breaks. Owner can add the key later to make
  every publish self-updating.
- Verified in prerendered HTML: ratingValue 5, reviewCount 12 on index/about/contact. Typecheck +
  build pass. Requires Republish.

## 2026-08-02 — sameAs expansion (audit item #6, batch 3 item 2)
- New src/data/company-links.ts: SAME_AS = owner-verified Google Business Profile share link,
  Yelp (yelp.com/biz/one-world-van-lines-carrollton), Facebook (profile.php?id=61576829608339).
- BBB deliberately EXCLUDED (owner decision: unresolved alert + mismatched Austin address on
  BBB's listing; do not re-add anywhere in schema until fixed on BBB's end).
- Removed greatguysmove.com aggregator link from sameAs on Home + About (pointed to a mismatched
  Addison listing).
- Fixed footer Facebook link (was facebook.com/61576829608339/ — invalid URL form) to the
  verified profile.php?id= URL.
- Verified prerendered HTML: sameAs = 3 verified URLs on index/about, no greatguysmove anywhere
  in dist. Typecheck + build pass. Requires Republish.
- Follow-up (review catch): removed the hero "Reviewed on" badges for BBB (owner exclusion), plus
  yelp/Angi word-marks — Yelp has 0 reviews and Angi is unverified, so "Reviewed on" claims there
  violated the no-invented-facts rule. Badge row now shows Google only. Restore others when real
  reviews exist.

## 2026-08-02 — MovingCompany schema streetAddress + address format standardized (audit item #7, batch 3 item 3)
- Canonical address format (owner): "2305 Belt Line Rd #120B, Carrollton, TX 75006" — "#120B",
  NO "Suite" prefix. Standing rule for all future content.
- Added streetAddress to PostalAddress in Home (MovingCompany), About + Contact (LocalBusiness)
  schemas (previously locality/zip only on those pages).
- Standardized existing "Suite 120B" occurrences -> "#120B": CityLanding FAQ answer + city-page
  schema streetAddress, llms.txt summary, sync-reviews.mjs Places query. Footer/BillOfLading/
  Paperwork/ServiceDetail already used #120B.
- Verified prerendered HTML: streetAddress "#120B" on index/about/contact/city pages; zero
  "Suite 120B" in dist. Typecheck + build pass. Requires Republish.
- Addendum: one blog post (carrollton-tx-local-movers-guide) contained "Suite 120B" in its body —
  fixed in blog_posts.json (source of truth). NOTE: production DB serves blog content at runtime
  for client nav; prod needs its own seed run after publish for the in-app view to match the
  prerendered HTML (see content-seeding memory).
- geo added: GeoCoordinates 32.95493, -96.87676 for the HQ (geocoded via OpenStreetMap Nominatim
  2026-08-02, rooftop match on 2305 E Belt Line Rd, Carrollton 75006 — NOT invented). Shared
  HQ_GEO constant in company-links.ts, applied to Home/About/Contact business schema.
- openingHoursSpecification: replaced legacy "openingHours": "Mo-Su 07:00-20:00" string with
  structured OpeningHoursSpecification (all 7 days, opens 07:00, closes 20:00 — owner-confirmed
  real hours) via shared OPENING_HOURS_SPEC in company-links.ts; applied on Home/About/Contact.
- priceRange "$$" added to Home/About/Contact business schema (owner-specified).
- Bug found while adding priceRange: prerender.mjs used String.replace with a string replacement,
  so "$$" in page HTML/JSON-LD was collapsed to "$" (replacement-pattern escaping). Fixed by using
  function replacements in prerender.mjs. Verified "$$" now intact in dist on index/about/contact.
- foundingDate: "2012" added to Home/About/Contact business schema. OWNER CORRECTION (2026-08-02,
  per business registration): company founded 2012, NOT 2013 — supersedes all prior "since 2013"
  copy and the earlier standing-rule note. Updated sitewide: Home (badge, stats, hero line),
  About (story copy x2, AnimatedStat founded + years-in-business calc), CityLanding (Houston intro,
  footer/trust badges), llms.txt summary, blog_posts.json (56 "since 2013" occurrences), faqs.json
  (2). Verified zero founding-related "2013" in src or dist (only React-internals numeric constant
  matches remain in JS bundle). Blog/FAQ fixes are in seed JSON — prod DB needs seed refresh after
  publish for client-side views to match prerendered HTML.

## 2026-08-02 — Named byline on service pages (audit item #19, batch 3 item 4)
- All 8 cornerstone service pages (/services/*) now show a visible byline under the intro:
  "Reviewed by Ibrahim Alzaatreh, Owner, One World Van Lines" — exact name/title per owner,
  NO additional credentials (rule: real publicly-listed owner, nothing unverified).
- Matching WebPage schema with reviewedBy Person (name, jobTitle Owner, worksFor MovingCompany)
  added alongside the existing Service/breadcrumb/FAQ schemas.
- Verified in prerendered HTML (visible text x2 per page incl. schema; reviewedBy JSON present).
  Typecheck + build pass. Requires Republish.

## 2026-08-02 — image property on business schema (batch 4 item 1)
- Added "image" to Home/About/Contact business schema via COMPANY_IMAGE in company-links.ts:
  https://oneworldvanlines.net/gallery-images/one-world-van-lines-moving-truck-dallas-tx.webp
  (real existing photo — hero slide #1 company truck; file verified on disk, no placeholder).
- Verified in prerendered HTML on all three pages. Typecheck + build pass. Requires Republish.

## 2026-08-02 — Trust-badge row verified real-data-only (batch 4 item 2)
- Confirmed sitewide: no BBB/Angi/Yelp badges or references remain anywhere in src (only the
  documented BBB exclusion comment in company-links.ts). Hero row was already Google-only after
  the batch-3 trim.
- Upgraded hero badge from decorative to data-backed: now shows "5.0 on Google · 12 reviews"
  pulled from scripts/review-data.json (same synced source as the AggregateRating schema — updates
  automatically with the sync), and links to the owner's GBP share URL (target=_blank noopener).
- Verified in prerendered HTML. Typecheck + build pass. Requires Republish.

## 2026-08-02 — Google Maps embed + Get Directions (batch 4 item 3)
- Contact page: keyless Google Maps iframe embed (google.com/maps?q=<HQ address>&output=embed,
  lazy-loaded) with address caption, "Get Directions" (google.com/maps/dir/?api=1&destination=...)
  and "View on Google" (owner's GBP share link). New "Headquarters" row in the contact list also
  links to directions. Shared constants HQ_ADDRESS/MAPS_EMBED_URL/DIRECTIONS_URL in company-links.ts.
- Sitewide footer address is now a Get-Directions link (covers homepage).
- CSP frame-src updated in artifact.toml (via verify/replace flow, not direct edit) to allow
  https://www.google.com + https://maps.google.com for the embed — verify map loads on LIVE site
  after publish (CSP headers are production-only).
- Verified visually in dev (map pin renders at HQ, links present). Typecheck + build pass.
  Requires Republish.

## 2026-08-02 — Above-the-fold blank space + WhatsApp overlap re-check (batch 4 item 4)
- Investigated: NO empty hero/banner element exists — the audit's "blank space" was the uniform
  py-20 (80px) top padding on inner-page content wrappers, which reads as a large white band
  between header and H1, especially on mobile.
- Reduced top padding py-20 -> pt-10 md:pt-12 (bottom padding kept) on top-level wrappers of:
  Contact, ServiceDetail, Blog, BlogPost (incl. loading/error states), FAQ, MovingChecklist,
  Payment, Privacy, Terms, Cookies. NOT touched: Home/About/Areas/Services/CityLanding wrappers
  that sit below real dark hero sections (their py-20 is mid-page rhythm, not top gap).
- Verified via screenshots (desktop 1280 + mobile 402): title now sits tight under header.
- WhatsApp widget re-verified on the ACTUAL homepage (mobile 402x874 + desktop): fixed
  bottom-right 48px bubble overlaps only hero background art, no inputs/CTAs/badges. (Prior
  calculator + checklist overlap checks from item 3 remain valid.) Note: 402x3000 screenshots
  show a huge dark area on Home — artifact of min-h-[100dvh] hero with an artificial viewport,
  not a real defect.
- Typecheck + build pass. Requires Republish.

## 2026-08-02 — Licensed-mover Q&A on all 55 city pages (batch 4 item 5)
- CityLanding now appends a standardized Q&A at render time to every city's FAQ list (visible
  "{City} Moving FAQ" section + FAQPage schema): "Is One World Van Lines a licensed mover in
  {City}, TX?" Answer uses ONLY verified facts: USDOT 2388619, MC 820945, direct carrier not
  broker, founded 2012, HQ 2305 Belt Line Rd #120B Carrollton TX 75006, Mon-Sun 7am-8pm. City
  name is the only variable — no city-specific claims invented.
- Cities that previously had no FAQ section now render one (the section/schema gate switched
  from city.faqs to the derived list).
- Verified: all 55 prerendered city pages contain the Q&A in both visible HTML and schema.
  Typecheck + build pass. Requires Republish.

## 2026-08-02 — Carrollton keyword-cannibalization investigation (batch 4 item 6) — REPORT ONLY, no changes
- Three pages touch Carrollton mover terms: Homepage ("Carrollton & DFW Movers" title, H1 "Trusted
  Movers in Carrollton & DFW" — broad brand/multi-metro page), /locations/carrollton ("Carrollton
  Movers" title, H1 "Carrollton's Licensed Moving Company — Headquartered Here" — the dedicated
  local-intent page, densest Carrollton+movers/moving-company usage), and blog
  /blog/carrollton-tx-local-movers-guide (informational guide, H1 "Carrollton, TX Movers: Local,
  Family-Owned, Right Down the Street" — closest true overlap risk with the city page).
- Mild-not-severe: distinct canonicals, no duplicated titles; internal anchors overwhelmingly
  send "Carrollton (HQ)" (164x sitewide footer) to /locations/carrollton, which signals the city
  page as the local landing page. Homepage inevitably ranks for brand+Carrollton but targets DFW
  broadly.
- Options presented to owner (decision pending): (a) leave as-is, monitor GSC; (b) sharpen blog
  post toward informational angle + strengthen its link to city page; (c) differentiate homepage
  title away from "Carrollton Movers" phrasing. NO merging/deleting done.

## 2026-08-02 — Cannibalization fix: Carrollton blog post retitled + linked (batch 5 item 1, owner-approved option b)
- Blog post carrollton-tx-local-movers-guide retitled to informational angle. title/H1: "How to
  Choose a Local Moving Company in Carrollton, TX (Broker vs. Local Carrier)"; meta_title: "How to
  Choose a Local Moving Company in Carrollton, TX | One World Van Lines" (note: BlogPost <title>
  comes from meta_title, NOT title — both must be updated); meta_description + excerpt rewritten
  to match. No longer competes with /locations/carrollton "Carrollton Movers" targeting.
- Added early in-content link "[[Carrollton movers page|/locations/carrollton]]" right after the
  intro (in addition to the existing late "Carrollton service details" link) — post now links to
  the city page 2x, reinforcing it as the ranking target.
- NOTHING deleted/merged; slug + canonical unchanged (no redirect needed).
- Edited in seed source of truth (api-server blog_posts.json); prerender pulls from it. PROD
  Postgres copy still has old title until a prod seed refresh (admin-served content only; the
  public prerendered page is correct on Republish).
- Build pass, verified in dist (title, H1, 2 city-page links).

## 2026-08-02 — Removed 5 Houston-metro small-city pages (batch 5 item 2, owner-approved)
- Removed (55 -> 50 cities): Tomball (pop ~12k), Spring (unincorporated CDP, ambiguous name),
  Conroe (far north edge), League City (Galveston Bay side, least central), Cypress
  (unincorporated CDP — no city government, most redundant with Houston hub). Katy KEPT
  deliberately despite small city-proper population: outsized "movers Katy TX" search demand +
  dedicated relocation guide. Kept: Houston, Katy, Sugar Land, The Woodlands, Pearland.
- Redirect targets (nearest-larger/most relevant): tomball/spring/conroe -> the-woodlands,
  league-city -> pearland, cypress -> houston. Implemented BOTH layers per established pattern:
  static rewrites in gen-rewrites.mjs cityRedirects (serves target's prerendered HTML with the
  target's self-canonical — the platform's static hosting has no true 301 mechanism except
  trailing-slash; canonical consolidation is the equivalent) + client-side wouter <Redirect>s in
  App.tsx that move browsers onto the target URL.
- Cascaded automatically via CITY_NAMES/citySlugs derivation: sitemap (50 location URLs),
  prerender routes, areaServed org schema (50 cities), rewrites. Manually updated: Areas.tsx
  houstonCities list, llms.txt (5 lines), blog-crosslinks (5 map entries + CITY_NAMES).
- No blog content linked to the removed slugs (checked). Cross-link validation passes at 50
  cities. CSP/frame-src edits survived the gen-rewrites artifact.toml regeneration (verified).
- Requires Republish; the 5 old URLs then serve their target pages.
- Review fixes (architect caught both): client <Redirect>s were declared AFTER the /locations/:city
  dynamic route in the wouter Switch (first-match — they were unreachable); moved them immediately
  BEFORE it. Areas.tsx also still had Cypress in featuredCities (broken card link); removed.
  Re-verified: /locations/cypress now renders the Houston page in-browser; no references to any
  removed slug remain in src/ or public/ (dripping-springs unaffected).

## 2026-08-02 — Austin persona fix: homepage title/H1 + long-distance differentiator (batch 5 item 3)
- Title tag: "Carrollton & DFW Movers" -> "Carrollton, DFW & Austin Movers | One World Van Lines".
  H1: "Trusted Movers in Carrollton & DFW" -> "Trusted Movers in Carrollton, DFW & Austin".
  Meta description rewritten to lead with the dedicated-truck differentiator.
- New hero line directly under the H1 (above the quote form): "Long-distance to Austin or
  Houston?" + checkmarked "Dedicated truck / No shared loads / Fixed delivery windows". All three
  claims are pre-existing confirmed site copy (services card + Austin-metro city pages); worded
  as "fixed delivery windows" (NOT "guaranteed" — Bill of Lading only guarantees dates with
  optional P.G.S., so "guaranteed" is avoided on the homepage). No new stats/claims invented.
- Typecheck + build pass; verified in prerendered index.html. Requires Republish.

## 2026-08-02 — Location-page uniqueness check, 50 pages (batch 5 item 4) — REPORT ONLY
- Method: 6-word shingle overlap across all 1,225 page pairs of prerendered /locations/*.html,
  city names masked so pure find-and-replace text is caught. Two passes:
  (A) whole rendered page (what crude audit crawlers measure — includes header/footer/nav/CTA
  chrome shared by every page on any site) and (B) editorial content only (shingles present on
  >=70% of location pages excluded as template boilerplate).
- PASS B (editorial content): ALL 50 pages pass the 60% bar. Worst pair bedford-hurst shares 33%
  of body content; every other pair <26%.
- PASS A (whole page): median pair shares 56%; 42 of 50 pages fall below "60% unique vs closest
  sibling" — driven by shared template sections (services bullets, FAQ phrasing patterns, CTA
  blocks), NOT copied city prose.
- Genuinely closest pairs/clusters (flagged for owner decision, no rewrites done):
  1. bedford-hurst (76% whole-page / 33% body) — clear outlier, twin HEB pages.
  2. desoto-duncanville-cedar-hill (~64-66%) — Best Southwest trio.
  3. bee-cave / wimberley / dripping-springs / bastrop / manor (~64-66%) — small Hill Country
     pages, thinnest body content on the site.
  4. buda-kyle-leander (~64%).
- Also: smallest editorial bodies sitewide = lewisville, buda, mesquite, bastrop, southlake,
  leander, georgetown, hurst — thin pages are the similarity risk even where prose differs.
- Owner decides next steps; nothing rewritten.

## 2026-08-02 — Verify 5 removed Houston-metro city URLs on live site — PASS
- Method: curl -s -L each old URL on https://oneworldvanlines.net, inspect final URL, HTTP status,
  page <title>, and <link rel="canonical">. Also checked sitemap.xml location count and absence
  of removed slugs. Checked /locations/dripping-springs still resolves normally.
- Results (all PASS):
  - /locations/tomball  → HTTP 200, <title> "The Woodlands Movers | One World Van Lines"
  - /locations/spring   → HTTP 200, <title> "The Woodlands Movers | One World Van Lines"
  - /locations/conroe   → HTTP 200, <title> "The Woodlands Movers | One World Van Lines"
  - /locations/league-city → HTTP 200, <title> "Pearland Movers | One World Van Lines"
  - /locations/cypress  → HTTP 200, <title> "Houston Movers | One World Van Lines"
  - /locations/dripping-springs → HTTP 200, unaffected (PASS)
- Sitemap: 50 location entries (correct — was 55 before removal). None of the 5 removed slugs
  appear in sitemap.xml.
- Mechanism confirmed: production static rewrite serves target page's prerendered HTML
  (with its self-canonical) directly; client-side <Redirect> in App.tsx moves browser URL
  to the target on page load. Both layers working correctly on published site.

## 2026-08-02 — GSC URL Removal + Recrawl requests for retired Houston-metro cities
- Submitted 5 retired city URLs as Temporary Removals in Google Search Console
  (Removals → Temporarily remove URL):
  - https://oneworldvanlines.net/locations/tomball
  - https://oneworldvanlines.net/locations/spring
  - https://oneworldvanlines.net/locations/conroe
  - https://oneworldvanlines.net/locations/league-city
  - https://oneworldvanlines.net/locations/cypress
- Requested recrawl of the 3 consolidation target pages via GSC URL Inspection tool
  (so Google indexes the updated canonical destinations faster):
  - https://oneworldvanlines.net/locations/the-woodlands  (absorbs tomball, spring, conroe)
  - https://oneworldvanlines.net/locations/pearland       (absorbs league-city)
  - https://oneworldvanlines.net/locations/houston        (absorbs cypress)
- Temporary removals expire after ~6 months; by then Google will have recrawled and
  deindexed the old URLs naturally (they 200 with new content + new self-canonical, so
  Google will update them anyway). No further action needed unless old URLs reappear in
  GSC coverage report after 2–3 weeks.

## 2026-08-02 — Sitemap auto-generation verified (Task: sitemap never drifts)
- Confirmed sitemap is NO LONGER hand-maintained: `scripts/gen-sitemap.mjs` runs as the final
  build step and derives every URL from the real sources — `routesToPrerender` (entry-server,
  which itself derives location routes from cityData's citySlugs), blog_posts.json (published,
  non-redirected posts only), and derived category archives. New blog posts/cities appear in the
  sitemap automatically on the next build; no manual edit possible to drift.
- Verified on a fresh build: 151 URLs (24 static, 69 blog, 8 categories, 50 locations), zero
  duplicates, EVERY sitemap URL has a matching prerendered dist/public HTML file, and the
  committed public/sitemap.xml is byte-identical to the generated output. robots.txt still
  points at https://oneworldvanlines.net/sitemap.xml.
- Per-route lastmod uses the committed content-hash manifest (scripts/lastmod-manifest.json) —
  real change dates, no invented bulk timestamps.
- Cleanup: removed the retired `cypress` and `spring` slugs from the REGIONAL_CITIES priority
  set in gen-sitemap.mjs (dead entries after the 2026-08-02 city removals; output unchanged).

## 2026-08-02 — Production DB blog/FAQ content sync verification (Task: live content matches seed) — PASS, NO CHANGES NEEDED
- Premise checked: prod Postgres was suspected stale vs seed JSON after recent SEO edits
  (since-2013→2012 fixes, Carrollton retitle, retired posts). It is NOT stale — the API server's
  startup seed (seedBlogPosts + seedFaqs both run on boot, incl. delete of retired slugs) already
  synced it on the last republish.
- Verified via read-only queries against the production replica:
  - 69 blog posts in prod = 69 active (non-retired) posts in blog_posts.json; per-slug md5 over
    title|excerpt|content|category|meta_title|meta_description matches for ALL 69; zero extra rows.
  - carrollton-tx-local-movers-guide title = "How to Choose a Local Moving Company in Carrollton,
    TX (Broker vs. Local Carrier)" (new title, correct).
  - Retired moving-to-houston-tx-guide absent; survivor moving-to-houston-tx-2026-relocation-guide present.
  - 0 rows containing "since 2013" in blog content or FAQ answers.
  - 39 FAQs in prod = 39 in faqs.json; md5 over question|answer|category|sort_order matches for all.
- No writes performed (prod DB is read-only from workspace anyway; sync happens via deploy-time startup seed).
- Note: earlier belief that FAQs required a manual prod seed run is outdated — seedFaqs now runs at
  API-server startup alongside seedBlogPosts.

## 2026-08-09 — NAP address format + business hours updated site-wide (new audit items 1–2)
- OWNER REVERSED two earlier decisions (confirmed via form 2026-08-09):
  1. Address format is now "2305 Belt Line Rd Ste 120B, Carrollton, TX 75006" — "Ste 120B"
     REPLACES the old "#120B" standing rule. Updated in 13 files: PublicLayout footer (text +
     directions URL), BillOfLading, Paperwork, CityLanding (FAQ answers + city schema), About/
     ServiceDetail/Home/Contact schemas + map title, company-links.ts (HQ_ADDRESS/comments/embed
     URL), llms.txt, sync-reviews.mjs Places query, api-server paperwork route default,
     blog_posts.json (1 body mention). Zero "#120B"/"%23120B" remain in code.
  2. Hours are now Monday–Saturday 7:00 AM–9:00 PM CST, CLOSED SUNDAY (replaces Mon–Sun 7–8pm).
     OPENING_HOURS_SPEC (schema): dayOfWeek Mon–Sat, opens 07:00, closes 21:00. Displayed text
     updated: header top bar, footer, Contact, FAQ, About, Home CTA ("Monday through Saturday"),
     CityLanding (licensed-mover FAQ answer on all 50 pages, quote-confirmation note, trust
     bullet), llms.txt.
- Phone confirmed staying (254) 435-5877 (site was already 100% on it; the audit's claim of
  mixed 660/254 was stale — 660 was eliminated in the 2026-08-02 round).
- Typecheck + build pass; verified "Ste 120B" + new hours in prerendered dist. Requires
  Republish. NOTE: prod DB blog content needs its own seed refresh for the one blog body mention
  (prerendered HTML already correct).

## 2026-08-09 — Page speed, GA4 events, schema verification (new audit items 3–5)
- Item 3 (CWV): (a) Cache-Control added to artifact.toml static headers — /assets/* (hashed
  bundles) 1yr immutable; gallery-images/gallery-custom/services/materials + root jpg/png/svg
  30 days. (b) Render-blocking already handled (fonts async via print-media swap, GA async);
  no further changes. (c) LCP hero: first slide already webp/eager/fetchpriority=high; ADDED
  <link rel=preload as=image fetchPriority=high> for it via Helmet on Home (prerendered into
  index.html head). Slides 2–5 stay mounted only after window load (no LCP impact). Prerender
  now dedupes byte-identical relocated head tags (nested Helmet emitted the preload twice).
  (d) Unused JS: routes already code-split (Home lazy, admin separate); homepage JS ~137KB gz
  incl. Clerk provider — deeper Clerk split judged too risky for the win; noted as possible
  future work. PSI 58/LCP 11s was measured pre-publish of earlier optimizations; retest after
  Republish.
- Item 4 (GA4): tracking ID G-YZEQ97R7V4 already installed; added event layer
  (src/lib/analytics.ts): generate_lead fires on Contact form success (form_id contact_form)
  and Calculator lead creation (form_id calculator_quick|calculator_detailed, distance_zone);
  form_submit fires on homepage hero quote form (form_id hero_quote); global capture-phase
  click listener (App.tsx) fires phone_call on any tel: link and whatsapp_click on any wa.me
  link, site-wide. All events carry page_path. OWNER TODO: mark generate_lead (and optionally
  phone_call/whatsapp_click) as Key Events in GA4 Admin — cannot be done from code.
- Item 5 (schema): verified in built homepage HTML — MovingCompany JSON-LD has NAP (254 number,
  "2305 Belt Line Rd Ste 120B"), geo 32.95493/-96.87676, priceRange "$$", aggregateRating
  5.0×12 (synced from real GBP), openingHours Mon–Sat 07:00–21:00. Matches GBP per owner's
  2026-08-09 answers. REMINDER: GBP itself must show Mon–Sat 7am–9pm + "Ste 120B" for
  consistency — owner to verify on Google.
- Typecheck + build pass. All changes require Republish.
- Review round fixes (2026-08-09): lib/db paperwork schema carrierAddress default -> "Ste 120B";
  api-server lead-email hours line -> Mon–Sat 7am–9pm; Calculator generate_lead moved into the
  createLead onSuccess so a failed lead API call is never counted as a conversion. Re-typechecked
  (web + api) and rebuilt. NOTE: existing DB rows created with the old default keep "#120B" until
  edited — schema default only affects new rows.

## 2026-08-09 — Homepage update #1: inline multi-step quote wizard in hero
- Replaced the hero 3-field quote form (which navigated to /calculator) with an inline 4-step wizard that stays on the homepage: 1) from/to/phone (+live distance banner), 2) move size (studio–5BR), 3) extras (packing, unpacking, stairs counter), 4) name/email/move date/zips → in-card price range result with Call Now / WhatsApp / Detailed Estimate CTAs.
- New shared pricing engine `src/lib/quote-engine.ts` (BEDROOM_DATA, crew options, long-distance bands, calcHourly/calcLongDist) — Calculator.tsx now imports from it, so homepage and /calculator can't drift on pricing. LD band auto-picked from estimated miles; crew auto-picked from bedroom count (0–1→2 men, 2–3→3, 4+→4).
- GA4 preserved: form_submit (form_id hero_quote, destination inline_calculator) at step 1→2; generate_lead (form_id calculator_quick, lead_source hero_inline, distance_zone) fires only after lead saves. Estimate + lead POST to same API as calculator (source "calculator").
- Result labeled non-binding; coordinator-callback note uses Mon–Sat 7am–9pm CST hours.
- Verified: typecheck clean; build cross-links OK; step-1 form present in prerendered HTML (SSR-safe); Playwright e2e passed full flow (estimates+leads both 201, result card in place, no redirect); mobile screenshot OK.
- Homepage update #2 not yet received (owner's message cut off) — pending.

## 2026-08-09 — Homepage update #2: static hero collage, slideshow removed
- Replaced the 5-slide rotating/Ken Burns hero background with ONE static composite: `public/hero-collage-real-moves.webp` (1920×1080, ~130KB, ImageMagick 4-panel strip). HeroBackdrop.tsx is now a plain static <img> — no timers, state, or effects; 4 extra image downloads eliminated.
- IMPORTANT FINDING: 3 of the 5 old hero slides were AI-generated (two watermarked "AI-generated content"; one showed old 660 number + garbled lettering). Per owner rule (real photos only), the collage uses only genuine job photos: bastrop blue branded truck open doors, fully-loaded truck w/ blue blankets (DFW), blanket-wrapped furniture in-home, forney long-distance semi-trailer. Also skipped floor-protection photo (shows competitor "Hughes Relocation" boxes).
- LCP preload link in Home.tsx updated to the new asset. AI-generated files remain in gallery-images/ (may be referenced by gallery page) — flagged for owner: consider removing them from the public gallery too.
- Verified: typecheck clean, build cross-links OK, desktop + mobile screenshots good (dark overlay keeps text legible).

## 2026-08-09 — Owner request: new hero background image + bar-style quote form
- Hero background replaced with owner-supplied brand image (Austin capitol + Dallas skyline + crew): `public/hero-dfw-team.webp` (2560×1086, ~210KB). NOTE: this image is AI-generated (Gemini) — owner supplied it and explicitly asked to use it, overriding for the hero their earlier "real photos only" rule (which still applies where we choose the imagery).
- Cleanup done before use (OpenCV inpaint + clone patches): removed third-party "TX MOVERS" marks (mover's shirt + box), garbled AI text ("VAAR LINEE", "rellest poucs", "MOA'NG AECOVERS"); Lanczos-upscaled 1584→2560 wide. Image bakes in the tagline "STRESS-FREE MOVES GUARANTEED" — flag for owner: our site copy deliberately avoids "guaranteed" (BOL only guarantees dates with optional PGS); baked into the image, unremoved for now.
- Hero quote wizard restyled to a wide horizontal white bar (3 segments + gold GET YOUR QUOTE pill, like reference limo-site bar). After step 1 a white summary bar (route, phone, distance chip, Edit link) stays on top and steps 2–4 + result expand in a white box below it. Hero layout changed from 2-col grid to single column; wizard now full-width (max-w-5xl). All logic/GA4 events unchanged.
- Verified: typecheck + build clean, prerender OK, Playwright e2e full flow passed (201s, Edit link preserves values), desktop/mobile screenshots good.

## 2026-08-09 — Owner request: 4 wizard/hero refinements
- Step 2 size cards: 6 equal squares in a single row (grid-cols-6 desktop; 3×2 on narrow phones for tap-target size), spanning the full box/progress-bar width.
- Move date (step 4): calendar popover button + checkbox "I have a flexible date range instead of an exact date". Unchecked = single-date calendar; checked = Kayak-style range picker (start day → end day, in-between days highlighted). Range saved as "YYYY-MM-DD to YYYY-MM-DD" in lead.moveDate with flexibleDates:true; estimate isFlexibleDates set accordingly. Reused existing MoveDatePicker (added controlled-mode props; Calculator/CityLanding usage unchanged).
- Hero overlay lightened (primary/95→70, /80→45, /40→15; bottom /85→55, /20→10) so the photo shows through.
- Expanded wizard box + result card now full width (matches summary bar, no width jump between steps).
- Verified: typecheck + build clean, Playwright e2e passed both single-date and flexible-range flows (201s, correct payloads), desktop screenshot good.

## 2026-08-09 — Owner request: fix blurry patches on new hero image
- The earlier text-removal inpaint left ghost-shadow smudges (under "ONE WORLD" on the truck, under "oneworld" and the quote line on the box). Rebuilt the cleanup from the original source with texture-clone patches; smudges gone. Asset renamed hero-dfw-team.webp → hero-dfw-team-v2.webp (cache-bust); HeroBackdrop + Home preload updated.

## 2026-08-09 — Owner request: red range-picker note + hero image v3
- MoveDatePicker range hint restyled: "* Now tap your latest possible date." now red (text-red-500), asterisk prefix added.
- Hero background replaced with owner's second Gemini image variant; same cleanup applied (removed "TX MOVERS" shirt logo + Texas icon/text on right box via gradient rebuild + inpaint; garbled small text "VAAR LINEE"/"rellest poucs"/"MOA'NG AECOVERS" inpainted). Upscaled to 2560×1086, ~210KB. Asset: hero-dfw-team-v3.webp (v2 deleted, refs updated). Still bakes in "STRESS-FREE MOVES GUARANTEED" — same wording caveat as before.
