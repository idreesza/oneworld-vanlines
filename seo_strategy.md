# SEO Strategy

## In scope
- Public marketing pages
- Service detail pages
- City landing pages under `/locations/*`
- Blog index and blog posts under `/blog/*`
- Public utility/legal pages that are intended to be discoverable (`/calculator`, `/contact`, `/faq`, `/gallery`, `/payment`, `/privacy`, `/terms`, `/legal/cookies`, `/moving-checklist`, `/paperwork`, `/paperwork/bill-of-lading`)

## Out of scope
- Auth flows (`/sign-in`, `/sign-up`)
- Authenticated worker portal (`/worker`)
- Authenticated admin routes (`/admin/**`)

## Target audience
- Households and businesses in Texas planning local, long-distance, apartment, office, packing, storage, or specialty-item moves.
- Primary geographic focus appears to be DFW, Greater Austin, and Houston.

## Primary keywords
- dallas movers
- moving company dallas tx
- dfw movers
- austin movers
- houston movers
- long-distance movers texas
- apartment movers dallas tx
- commercial movers dallas tx
- packing services dallas
- piano movers dallas tx

## Rendering model
- Frontend stack: React + Vite + Wouter.
- Public routes are build-time prerendered to static HTML using `src/entry-server.tsx` and `scripts/prerender.mjs`.
- Protected app routes remain client-rendered and are out of scope for SEO.

## Content accuracy guardrails
- Do not publish owner-unverified ratings, review counts, years-in-business figures, or move-volume statistics on indexed pages.
- Do not publish unsupported market-leadership or ranking claims such as `top-rated`, `most trusted`, or similar comparative trust language unless the owner can substantiate them.
- Do not hardcode public pricing ranges unless they are owner-approved and traceable to the current pricing model; otherwise route users to the calculator or explain pricing factors qualitatively.

## Dismissed categories
- None yet.
