---
name: OneWorld prerender / SSG
description: How the oneworld SPA serves crawlable per-route static HTML at build time, and its constraints.
---

# OneWorld build-time prerender (SSG)

The static deploy prerenders public routes to `<route>/index.html` so crawlers get
real content + per-route `<head>` instead of an empty `#root` with homepage-only head.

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
- **SSR-safety:** any `window`/`document` access during render (not in an effect/handler) crashes
  the prerender. Guard with `typeof window !== "undefined"`. (MoveDatePicker popover sizing was one.)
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
