---
name: OneWorld prerender / SSG
description: How the oneworld SPA serves crawlable per-route static HTML at build time, and its constraints.
---

# OneWorld build-time prerender (SSG)

The static deploy prerenders public routes to FLAT `<route>.html` files (root stays
`index.html`) so crawlers get real content + per-route `<head>` instead of an empty
`#root` with homepage-only head.

## CRITICAL: clean URLs need explicit rewrites — directory index does NOT work
**Why:** Replit static serving serves a file only when the request path matches a
real file exactly; it does NOT auto-resolve `<dir>/` → `<dir>/index.html`. Rewrite
wildcards (`*`) are valid ONLY at the END of `from`/`to` (no suffix transforms like
`/*.html` or `/*/index.html`), and there is NO cascade (first matching `from` wins;
a missing target 404s, never falls through). Existing files take precedence over
rewrites. So a single greedy `from="/*" to="/index.html"` hijacks every clean URL
(`/about`, `/locations/x`, `/blog/x`) and serves the homepage → Google sees every
page as a homepage duplicate (mass Discovered/Crawled-not-indexed).
**How to apply:** prerender writes flat `<route>.html`; `scripts/gen-rewrites.mjs`
emits one explicit `from="/route" to="/route.html"` per prerendered route (plus
trailing-slash variants for parent pages that also own a child dir — `/blog`,
`/services`, `/paperwork`), with the catch-all `/* → /index.html` kept LAST as the
SPA fallback. **Drift trap:** these rewrites live in committed `artifact.toml` and
are read at deploy time BEFORE the build runs, so a build alone never refreshes them
— after any blog/route change you MUST re-run the build then `gen-rewrites.mjs`, install
the temp toml via the artifacts skill's `verifyAndReplaceArtifactToml`, and republish,
or new clean URLs silently fall through the catch-all to the homepage again.

## How it works
- A separate SSR build (`PRERENDER_SSR=true`) bundles `src/entry-server.tsx`, which has its
  own eager `<Switch>` mirroring the public routes in `App.tsx`. EAGER imports are required —
  `renderToString` cannot resolve `App.tsx`'s `React.lazy`/`Suspense` public routes.
- `@clerk/react` is aliased to `src/prerender/clerk-stub.tsx` during the SSR build (Clerk in the
  public path is only `useUser()` + `<UserButton/>` in PublicLayout).
- The client still uses `createRoot` (no hydration).
- `scripts/prerender.mjs` reads the built `dist/public/index.html` as a template, renders each
  route, injects head into the `<!--SSR_HEAD-->` placeholder, and writes per-route files.

## Non-obvious constraints / gotchas
- **react-helmet-async@3 (the pinned fork) renders head tags INLINE into the body during SSR and
  does NOT populate the SSR context.** So prerender extracts `<title>/<meta>/<link>/ld+json` from
  the rendered body and relocates them into the head. Relies on the fact that no app component
  emits bare head tags in the body. A build-time assertion enforces exactly one `<title>` and a
  canonical per page.
- **Relocated head tags MUST carry `data-rh="true"` or the client DUPLICATES every meta/link/ld+json
  tag.** Client uses `createRoot` (no hydration); RHA's `updateTags` only reconciles head nodes it
  finds via `querySelectorAll(\`${type}[data-rh]\`)`. Prerendered tags without that attribute are
  invisible to it, so on mount it APPENDS its own copies → two robots/description/og/etc. in the
  live DOM (raw served HTML still shows one — the dup is post-JS only). `prerender.mjs`'s
  `extractHelmetTags` stamps `data-rh="true"` on relocated meta/link/script tags (title excluded —
  managed via `document.title`, never dups). **Why:** matches RHA's intended SSR→client handoff.
  **How to apply:** never strip `data-rh` from relocated tags; if duplicates reappear, check that
  attribute survives relocation.
- **SSR-safety:** any `window`/`document` access during render (not in an effect/handler) crashes
  the prerender. Guard with `typeof window !== "undefined"`. (MoveDatePicker popover sizing was one.)
- **Client-only `lazy()`/`Suspense` inside an eagerly-SSR'd public page must be gated on
  `!import.meta.env.SSR`, not just runtime state (e.g. a `clientMounted` flag set in `useEffect`).**
  A state-only guard is logically correct (effects don't run in `renderToString`) but gives no
  build-time guarantee; a stale/pre-fix `dist/` or a future effect-timing change can let React's
  "renderToString does not support Suspense" warning leak as literal text into the prerendered
  body. `import.meta.env.SSR` is statically known, so Vite dead-code-eliminates the lazy branch
  from the server bundle entirely. Combine both (`!import.meta.env.SSR && clientMounted`) so the
  client still waits for post-hydration mount.
- **`SeoHead` `canonical` prop is a PATH, not a full URL** — it prepends `https://oneworldvanlines.net`.
  Passing a full URL doubles it.
- **Drift risk:** the SSR route table is hand-mirrored from `App.tsx`; when adding/removing public
  routes, update `entry-server.tsx` too. The head assertion catches missing-head regressions but not
  a route that's simply absent from `routesToPrerender`.
- **Blog posts (`/blog/:slug`) ARE prerendered** — but NOT via DB. The bundled JSON
  `artifacts/api-server/src/data/blog_posts.json` is the blog source of truth (server upserts it on
  startup), so `prerender.mjs` reads that file directly, maps snake_case→camelCase to the `BlogPost`
  model, and passes each post to `render(url, post)`. `render` seeds the React Query cache via
  `queryClient.setQueryData(getGetBlogPostQueryKey(slug), post)` so `useGetBlogPost` resolves
  synchronously during `renderToString` — no live API/DB at build time. New posts in the JSON get
  prerendered automatically on the next build. `routesToPrerender` still excludes blog routes;
  they're appended in the prerender loop.

**String.replace pitfall:** prerender.mjs injects head/body via `.replace()`. String replacements interpret `$` patterns (`$$`→`$`, `$&` etc.), silently corrupting page content like priceRange "$$". Always use function replacements (`.replace(x, () => y)`) when injecting arbitrary HTML.
