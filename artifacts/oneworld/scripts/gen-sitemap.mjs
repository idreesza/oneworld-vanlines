// Generates public/sitemap.xml and dist/public/sitemap.xml from the same
// route sources that drive prerendering and rewrites, so the sitemap can never
// drift from the actual published URL inventory.
//
// Run AFTER `pnpm --filter @workspace/oneworld run build` (it imports the built
// dist/server/entry-server.js for routesToPrerender). Writes:
//   - artifacts/oneworld/public/sitemap.xml  (source of truth, committed)
//   - artifacts/oneworld/dist/public/sitemap.xml  (overrides the Vite copy)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const DOMAIN = "https://oneworldvanlines.net";

const blogJsonPath = path.resolve(
  root,
  "..",
  "api-server",
  "src",
  "data",
  "blog_posts.json",
);

const entryServerPath = path.join(root, "dist", "server", "entry-server.js");
if (!fs.existsSync(entryServerPath)) {
  throw new Error(
    `gen-sitemap: ${entryServerPath} not found — run the oneworld build first`,
  );
}

const { routesToPrerender } = await import(entryServerPath);

const blogPosts = JSON.parse(fs.readFileSync(blogJsonPath, "utf-8")).filter(
  (p) => p.published_at && !p._redirect_to,
);

function categoryToSlug(name) {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

// Derive category archive routes — these are indexed SEO hubs so they belong
// in the sitemap. Pagination pages (/blog/page/N) are noindex and excluded.
const catMap = new Map();
for (const p of blogPosts) {
  if (!catMap.has(p.category)) catMap.set(p.category, 0);
  catMap.set(p.category, catMap.get(p.category) + 1);
}
const categoryRoutes = Array.from(catMap.entries())
  .sort((a, b) => b[1] - a[1])
  .map(([name]) => `/blog/category/${categoryToSlug(name)}`);

// Priority and changefreq rules applied in order; first match wins.
const ROUTE_META = {
  "/": { priority: "1.0", changefreq: "monthly" },
  "/services": { priority: "0.9", changefreq: "monthly" },
  "/about": { priority: "0.8", changefreq: "monthly" },
  "/calculator": { priority: "0.8", changefreq: "monthly" },
  "/contact": { priority: "0.8", changefreq: "monthly" },
  "/areas": { priority: "0.8", changefreq: "monthly" },
  "/faq": { priority: "0.8", changefreq: "monthly" },
  "/blog": { priority: "0.7", changefreq: "monthly" },
  "/gallery": { priority: "0.6", changefreq: "monthly" },
  "/moving-checklist": { priority: "0.7", changefreq: "monthly" },
  "/paperwork": { priority: "0.6", changefreq: "monthly" },
  "/paperwork/bill-of-lading": { priority: "0.5", changefreq: "monthly" },
  "/payment": { priority: "0.5", changefreq: "monthly" },
  "/privacy": { priority: "0.3", changefreq: "yearly" },
  "/terms": { priority: "0.3", changefreq: "yearly" },
  "/legal/cookies": { priority: "0.2", changefreq: "yearly" },
};

const HIGH_PRIORITY_SERVICES = new Set(["residential", "long-distance"]);
const MAJOR_CITIES = new Set([
  "carrollton",
  "dallas",
  "houston",
  "austin",
  "plano",
  "frisco",
  "arlington",
  "fort-worth",
]);
const REGIONAL_CITIES = new Set([
  "mckinney",
  "the-woodlands",
  "katy",
  "sugar-land",
  "cypress",
  "pearland",
  "spring",
]);

function metaFor(route) {
  if (ROUTE_META[route]) return ROUTE_META[route];
  if (route.startsWith("/services/")) {
    const svc = route.slice("/services/".length);
    return {
      priority: HIGH_PRIORITY_SERVICES.has(svc) ? "0.9" : "0.8",
      changefreq: "monthly",
    };
  }
  if (route.startsWith("/locations/")) {
    const city = route.slice("/locations/".length);
    const priority = MAJOR_CITIES.has(city)
      ? "0.9"
      : REGIONAL_CITIES.has(city)
        ? "0.8"
        : "0.7";
    return { priority, changefreq: "monthly" };
  }
  if (route.startsWith("/blog/category/")) {
    return { priority: "0.6", changefreq: "weekly" };
  }
  return { priority: "0.6", changefreq: "monthly" };
}

function toDate(isoString) {
  return isoString ? isoString.slice(0, 10) : new Date().toISOString().slice(0, 10);
}

function urlEntry(loc, lastmod, changefreq, priority) {
  return `  <url><loc>${DOMAIN}${loc}</loc><lastmod>${lastmod}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>\n`;
}

const today = new Date().toISOString().slice(0, 10);
const STATIC_DATE = "2026-06-08";

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n\n`;

// Static prerendered routes (excludes /blog/:slug and /locations/:city which
// are handled separately with their own lastmod logic)
const staticRoutes = routesToPrerender.filter(
  (r) => !r.startsWith("/blog/") && !r.startsWith("/locations/"),
);
const serviceRoutes = staticRoutes.filter((r) => r.startsWith("/services/"));
const coreRoutes = staticRoutes.filter((r) => !r.startsWith("/services/"));
const locationRoutes = routesToPrerender.filter((r) =>
  r.startsWith("/locations/"),
);

xml += `  <!-- Core Pages -->\n`;
for (const r of coreRoutes) {
  const { priority, changefreq } = metaFor(r);
  const lastmod =
    r === "/moving-checklist" ||
    r === "/paperwork" ||
    r === "/paperwork/bill-of-lading"
      ? today
      : STATIC_DATE;
  xml += urlEntry(r, lastmod, changefreq, priority);
}

xml += `\n  <!-- Blog Posts -->\n`;
for (const post of blogPosts) {
  const lastmod = toDate(post.updated_at ?? post.published_at);
  const priority =
    Date.now() - new Date(post.published_at).getTime() < 90 * 86400 * 1000
      ? "0.7"
      : "0.6";
  const changefreq =
    priority === "0.7" ? "weekly" : "monthly";
  xml += urlEntry(`/blog/${post.slug}`, lastmod, changefreq, priority);
}

xml += `\n  <!-- Blog Category Archives -->\n`;
for (const r of categoryRoutes) {
  const { priority, changefreq } = metaFor(r);
  xml += urlEntry(r, today, changefreq, priority);
}

xml += `\n  <!-- Service Pages -->\n`;
for (const r of serviceRoutes) {
  const { priority, changefreq } = metaFor(r);
  xml += urlEntry(r, STATIC_DATE, changefreq, priority);
}

xml += `\n  <!-- City Landing Pages -->\n`;
for (const r of locationRoutes) {
  const { priority, changefreq } = metaFor(r);
  xml += urlEntry(r, STATIC_DATE, changefreq, priority);
}

xml += `\n  <!-- Legal (low priority) -->\n`;
for (const legal of ["/payment", "/privacy", "/terms", "/legal/cookies"]) {
  const { priority, changefreq } = metaFor(legal);
  xml += urlEntry(legal, STATIC_DATE, changefreq, priority);
}

xml += `\n</urlset>\n`;

const publicSitemap = path.join(root, "public", "sitemap.xml");
const distSitemap = path.join(root, "dist", "public", "sitemap.xml");

fs.writeFileSync(publicSitemap, xml, "utf-8");
console.log(`gen-sitemap: wrote ${publicSitemap}`);

if (fs.existsSync(path.dirname(distSitemap))) {
  fs.writeFileSync(distSitemap, xml, "utf-8");
  console.log(`gen-sitemap: wrote ${distSitemap}`);
}

console.log(
  `gen-sitemap: ${staticRoutes.length} static routes, ${blogPosts.length} blog posts,` +
  ` ${categoryRoutes.length} category archives, ${locationRoutes.length} location pages`,
);
