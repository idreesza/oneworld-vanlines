---
name: OneWorld perf & image optimization
description: How to optimize images and initial-load JS for the oneworld CSR SPA
---

# Image optimization
- **`sharp` is NOT installed; ImageMagick `magick` IS available** in this environment. Use `magick in -resize '1200x1200>' -quality 80 out` for recompression.
- The `public/` tree was the main perf offender (tens of MB of oversized photos). Service-card photos were huge PNGs; they are referenced **only** in `Services.tsx`, so converting them to WebP + updating that one file is safe.
- Gallery images (`public/gallery/`) are many and large; they only load on `/gallery` (lazy), not the homepage — recompress in place (same path/format) so no code refs change.
- Homepage LCP = the hero (`/hero-truck.jpg`). Keep it eager + `fetchPriority="high"`, give it intrinsic `width`/`height` (file is 780x775) to avoid CLS, and preload it in `index.html`.

# Initial-load JS
- The app is a **client-side-rendered SPA** (no SSR/prerender). All routes were eager-imported in `App.tsx`.
- **Lever:** keep `Home` eager, convert every other route to `React.lazy(() => import(...))`, wrap `<Switch>` in one `<Suspense fallback>`. This is the main way to cut initial JS for the homepage.

**Why:** mobile PageSpeed was poor due to (1) oversized images and (2) one monolithic JS bundle pulling in admin/calculator/gallery code on the landing page.

# Tooling quirk
- `rg`/bash output sometimes mangles certain image path strings (renders them as `n`). When in doubt, verify paths with `read`, `sed -n`, or `stat`/`find` rather than trusting `rg` echoes.
