// Generates the repo-root vercel.json from the live route sources:
// routesToPrerender (from the built entry-server.js) + published blog posts,
// blog category/pagination archives, and the legacy-URL redirect maps.
//
// Vercel reads vercel.json from the commit BEFORE the build runs, so the file
// must be committed. Behaviour:
//   - Locally (no CI/VERCEL env): rewrites vercel.json if it changed. Commit it.
//   - On Vercel or CI: only checks and WARNS if the committed file differs
//     (e.g. a new blog post was added without regenerating). It never fails
//     the build; the deploy just uses the committed routing until it is
//     regenerated locally and committed.
//
// The output is deterministic: it depends only on the route list, the blog
// JSON and the redirect map (all sorted), never on dates, review counts or
// file-system order, so a local build and a Vercel build produce the same file.
//
// Routing model (all sources use path-to-regexp syntax, no regex groups):
//   - Each prerendered page is a flat <route>.html file. Both /route and
//     /route/ are rewritten to it (200), matching the old host's behaviour; the
//     page's canonical points at the bare URL and the app strips the slash.
//   - Retired URLs get permanent 301 redirects to their replacement.
//   - There is NO catch-all rewrite: unknown paths fall through to 404.html
//     with a real 404 status.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { root, loadBlogPosts, loadBlogRedirects, blogArchiveRoutes } from "./content-lib.mjs";

const repoRoot = path.resolve(root, "..", "..");
const vercelJsonPath = path.join(repoRoot, "vercel.json");
const entryServerPath = path.join(root, "dist", "server", "entry-server.js");
if (!fs.existsSync(entryServerPath)) {
  throw new Error(`gen-vercel-config: ${entryServerPath} not found — run the oneworld build first`);
}
const { routesToPrerender } = await import(pathToFileURL(entryServerPath).href);

const blogPosts = loadBlogPosts();
const { categoryRoutes, categoryPageRoutes, pageRoutes } = blogArchiveRoutes(blogPosts);
const byPath = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const routes = [
  ...new Set([
    ...routesToPrerender.filter((r) => r !== "/"),
    ...blogPosts.map((p) => `/blog/${p.slug}`),
    ...categoryRoutes,
    ...categoryPageRoutes,
    ...pageRoutes,
  ]),
].sort(byPath);

for (const r of routes) {
  if (!/^\/[a-z0-9\-/]+$/.test(r)) {
    throw new Error(`gen-vercel-config: route "${r}" has characters that are not safe in a literal path-to-regexp source`);
  }
}

// ── Redirects (301) ──
const redirectMap = {};
for (const [alias, target] of Object.entries(loadBlogRedirects())) {
  redirectMap[`/blog/${alias}`] = `/blog/${target}`;
}
// Removed Houston-metro city pages -> consolidation targets (owner decision 2026-08-02).
Object.assign(redirectMap, {
  "/locations/tomball": "/locations/the-woodlands",
  "/locations/spring": "/locations/the-woodlands",
  "/locations/conroe": "/locations/the-woodlands",
  "/locations/league-city": "/locations/pearland",
  "/locations/cypress": "/locations/houston",
  // Old URLs from previous site versions.
  "/gallery-of-our-works": "/gallery",
  "/our-gallery": "/gallery",
  "/instant-moving-cost-estimates": "/calculator",
});
const routeSet = new Set(["/", ...routes]);
const redirects = [];
for (const [from, to] of Object.entries(redirectMap).sort(([a], [b]) => byPath(a, b))) {
  if (!routeSet.has(to)) throw new Error(`gen-vercel-config: redirect ${from} -> ${to} targets a page that is not built`);
  if (routeSet.has(from)) throw new Error(`gen-vercel-config: redirect source ${from} is also a live page`);
  redirects.push({ source: from, destination: to, statusCode: 301 });
  redirects.push({ source: `${from}/`, destination: to, statusCode: 301 });
}

// ── Rewrites ──
const rewrites = [];
for (const r of routes) {
  rewrites.push({ source: r, destination: `${r}.html` });
  rewrites.push({ source: `${r}/`, destination: `${r}.html` });
}
// Gallery photos used to live at /gallery/<file> before the folder was renamed
// to /gallery-images/ (old image URLs may be indexed or shared). `:file+`
// requires at least one segment, so it never shadows the /gallery page.
rewrites.push({ source: "/gallery/:file+", destination: "/gallery-images/:file+" });

// ── Headers ──
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.google-analytics.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "frame-src https://www.google.com https://maps.google.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'self'",
  "upgrade-insecure-requests",
].join("; ");
const longCache = "public, max-age=2592000";
const headers = [
  {
    source: "/:path*",
    headers: [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
      { key: "Content-Security-Policy", value: csp },
    ],
  },
  { source: "/assets/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  { source: "/gallery-images/:path*", headers: [{ key: "Cache-Control", value: longCache }] },
  { source: "/gallery-custom/:path*", headers: [{ key: "Cache-Control", value: longCache }] },
  { source: "/services/:path*.webp", headers: [{ key: "Cache-Control", value: longCache }] },
  { source: "/materials/:path*", headers: [{ key: "Cache-Control", value: longCache }] },
  { source: "/:path*.jpg", headers: [{ key: "Cache-Control", value: longCache }] },
  { source: "/:path*.png", headers: [{ key: "Cache-Control", value: longCache }] },
  { source: "/:path*.svg", headers: [{ key: "Cache-Control", value: longCache }] },
];

const config = {
  $schema: "https://openapi.vercel.sh/vercel.json",
  framework: null,
  installCommand: "pnpm install --frozen-lockfile",
  buildCommand: "pnpm run build",
  outputDirectory: "artifacts/oneworld/dist/public",
  headers,
  redirects,
  rewrites,
};

const total = headers.length + redirects.length + rewrites.length;
if (total > 2000) {
  throw new Error(`gen-vercel-config: ${total} routes exceeds Vercel's 2048 route limit`);
}

const text = JSON.stringify(config, null, 2) + "\n";
const current = fs.existsSync(vercelJsonPath) ? fs.readFileSync(vercelJsonPath, "utf-8") : "";
const summary = `${routes.length} pages (${rewrites.length} rewrites), ${redirects.length} redirects, ${headers.length} header rules`;

if (current === text) {
  console.log(`gen-vercel-config: vercel.json is up to date — ${summary}`);
} else if (process.env.VERCEL || process.env.CI) {
  // Warn only: Vercel already read the committed vercel.json before the build,
  // so failing here would block the deploy without fixing anything.
  console.warn(
    `gen-vercel-config: WARNING — the committed vercel.json differs from the generated one (${summary}).\n` +
      "The deploy will use the committed file. Run `pnpm run build` locally and commit vercel.json to update routing.",
  );
} else {
  fs.writeFileSync(vercelJsonPath, text, "utf-8");
  console.log(`gen-vercel-config: wrote vercel.json — ${summary}. Commit it.`);
}
