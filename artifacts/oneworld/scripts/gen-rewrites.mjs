// Regenerates the [[services.production.rewrites]] block in
// .replit-artifact/artifact.toml directly from the live route sources:
// routesToPrerender (from the built entry-server.js) + published blog slugs
// (from api-server/src/data/blog_posts.json) + blog category and pagination
// archive routes derived from the same blog JSON. This runs as the last step
// of the production build so the rewrite table is always in sync with the
// actual published URL inventory and never needs a separate manual refresh.
//
// Replit static serving only serves a rewrite/file when the request path matches
// an existing file exactly; it does NOT auto-resolve <dir>/ -> <dir>/index.html,
// rewrite wildcards (*) are valid only at the END of `from`/`to` (so no suffix
// transform like /*.html), and there is no cascade (the first matching `from`
// wins; a missing target 404s instead of falling through). Therefore every
// prerendered clean URL needs its own explicit rewrite to its flat <route>.html
// file, with the catch-all (/* -> /index.html) kept LAST as the SPA fallback.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const tomlPath = path.join(root, ".replit-artifact", "artifact.toml");
const blogJsonPath = path.resolve(
  root,
  "..",
  "api-server",
  "src",
  "data",
  "blog_posts.json",
);
const blogRedirectsPath = path.join(root, "src", "data", "blog-redirects.json");

const entryServerPath = path.join(root, "dist", "server", "entry-server.js");
if (!fs.existsSync(entryServerPath)) {
  throw new Error(
    `gen-rewrites: ${entryServerPath} not found — run the oneworld build first`,
  );
}

const { routesToPrerender } = await import(entryServerPath);

function categoryToSlug(name) {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

const blogPosts = JSON.parse(fs.readFileSync(blogJsonPath, "utf-8")).filter(
  (p) => p.published_at && !p._redirect_to,
);

// Legacy blog alias map: old slug → current published slug.
// Source of truth shared with App.tsx (src/data/blog-redirects.json).
const blogRedirects = JSON.parse(fs.readFileSync(blogRedirectsPath, "utf-8"));

const blogSlugRoutes = blogPosts.map((p) => `/blog/${p.slug}`);

// Derive category archive routes (/blog/category/:catSlug) and their paginated
// variants (/blog/category/:catSlug/page/:n for categories with >9 posts).
const catMap = new Map();
for (const p of blogPosts) {
  if (!catMap.has(p.category)) catMap.set(p.category, 0);
  catMap.set(p.category, catMap.get(p.category) + 1);
}
const PAGE_SIZE = 9;
const categoryRoutes = [];
const categoryPageRoutes = [];
for (const [name, count] of catMap.entries()) {
  const slug = categoryToSlug(name);
  categoryRoutes.push(`/blog/category/${slug}`);
  const catPages = Math.ceil(count / PAGE_SIZE);
  for (let p = 2; p <= catPages; p++) {
    categoryPageRoutes.push(`/blog/category/${slug}/page/${p}`);
  }
}

// Derive uncategorized pagination archive routes (/blog/page/2, /blog/page/3, ...)
const totalPages = Math.ceil(blogPosts.length / PAGE_SIZE);
const pageRoutes = [];
for (let p = 2; p <= totalPages; p++) {
  pageRoutes.push(`/blog/page/${p}`);
}

const routes = [
  ...routesToPrerender.filter((r) => r !== "/"),
  ...blogSlugRoutes,
  ...categoryRoutes,
  ...categoryPageRoutes,
  ...pageRoutes,
];

const block = (from, to) =>
  `[[services.production.rewrites]]\nfrom = "${from}"\nto = "${to}"\n\n`;

// Emit BOTH the clean URL and its trailing-slash variant for every route.
// Replit static serving does not auto-resolve <dir>/ and there is no general
// trailing-slash rule (wildcards are only valid at the END of `from`), so a
// request to /route/ would otherwise fall through to the catch-all and serve
// the homepage (wrong <title>/canonical). Parent pages whose flat file co-exists
// with a real child directory (e.g. /blog, /services) are also 301'd from /route
// to /route/ by the static server, so the trailing-slash variant is what serves
// them after that redirect. Both point at the same flat <route>.html file, which
// self-canonicalizes to the clean (no-slash) URL.
let rewrites = "";
for (const r of routes) {
  rewrites += block(r, `${r}.html`);
  rewrites += block(`${r}/`, `${r}.html`);
}
// Legacy blog aliases: serve the target article's prerendered HTML directly so
// crawlers, social bots, and AI scrapers receive real content (+ a self-canonical
// pointing at the live URL) before any JavaScript runs. Without these entries the
// catch-all serves the generic SPA shell, a classic soft-404 pattern for Google.
// Both the clean alias path and its trailing-slash variant are covered.
for (const [alias, target] of Object.entries(blogRedirects)) {
  rewrites += block(`/blog/${alias}`, `/blog/${target}.html`);
  rewrites += block(`/blog/${alias}/`, `/blog/${target}.html`);
}
// Old removed URL: serve the live gallery page so it consolidates instead of
// reporting as a soft 404 (the SPA also client-redirects it to /gallery).
// Removed Houston-metro city pages (owner decision 2026-08-02): serve the
// consolidation target's prerendered HTML (with its self-canonical) so crawlers
// and non-JS clients get real content instead of the SPA-shell soft-404; the
// client-side <Redirect>s in App.tsx move browsers onto the target URL.
const cityRedirects = {
  "tomball": "the-woodlands",
  "spring": "the-woodlands",
  "conroe": "the-woodlands",
  "league-city": "pearland",
  "cypress": "houston",
};
for (const [from, to] of Object.entries(cityRedirects)) {
  rewrites += block(`/locations/${from}`, `/locations/${to}.html`);
  rewrites += block(`/locations/${from}/`, `/locations/${to}.html`);
}
rewrites += block("/gallery-of-our-works", "/gallery.html");
// Legacy URLs that only redirect client-side in the React app (via wouter
// <Redirect>). Without these static entries, crawlers and social bots receive
// the SPA shell / homepage HTML on first load — wrong title, canonical, and
// meta tags — before any JavaScript runs (classic soft-404 pattern). The
// static rewrite is the authoritative redirect for non-JS clients; the
// client-side redirects remain as a fallback for browsers that land here via
// the catch-all.
rewrites += block("/our-gallery", "/gallery.html");
rewrites += block("/our-gallery/", "/gallery.html");
rewrites += block("/instant-moving-cost-estimates", "/calculator.html");
rewrites += block("/instant-moving-cost-estimates/", "/calculator.html");
// Legacy image URLs: gallery photos used to live at /gallery/<file> before that
// folder was renamed to /gallery-images/ (the old name collided with the
// /gallery page route). Old asset URLs may be indexed in Google Images or shared
// externally, so map them forward. Wildcard is valid at the END of both from/to.
// This is emitted AFTER the /gallery and /gallery/ page rewrites (in the loop
// above) so it never shadows the gallery page, and BEFORE the catch-all.
rewrites += block("/gallery/*", "/gallery-images/*");
// /_next/ paths do not exist on this site (it is a Vite SPA, not Next.js) but
// Googlebot discovered stale /_next/static/... URLs (external/bot-probed) and
// the catch-all was serving them the homepage HTML with HTTP 200 — a soft-404
// that pollutes the GSC coverage report. Rewriting them to themselves makes
// them hit a missing file, and a missing rewrite target returns a clean 404
// (no fall-through to later rules). robots.txt also has Disallow: /_next/.
// MUST stay before the catch-all.
rewrites += block("/_next", "/_next");
rewrites += block("/_next/", "/_next/");
rewrites += block("/_next/*", "/_next/*");
// SPA fallback for every non-prerendered route (admin, worker, auth, blog
// redirects, unknown URLs). MUST be the last rewrite.
rewrites += block("/*", "/index.html");

const text = fs.readFileSync(tomlPath, "utf-8");
const startMarker = "[[services.production.rewrites]]";
const tailMarker = "[services.env]";
const startIdx = text.indexOf(startMarker);
const tailIdx = text.indexOf(tailMarker);
if (startIdx === -1 || tailIdx === -1 || tailIdx < startIdx) {
  throw new Error(
    "gen-rewrites: could not locate the rewrites region in artifact.toml",
  );
}
const head = text.slice(0, startIdx);
const tail = text.slice(tailIdx);

fs.writeFileSync(tomlPath, head + rewrites + tail, "utf-8");
const aliasCount = Object.keys(blogRedirects).length;
console.log(
  `gen-rewrites: updated ${tomlPath} with ${routes.length} route rewrites` +
  ` (${categoryRoutes.length} category hubs, ${categoryPageRoutes.length} category pages, ${pageRoutes.length} uncategorized pages,` +
  ` + ${aliasCount} legacy blog aliases + gallery alias + 2 legacy page aliases + catch-all)`,
);
