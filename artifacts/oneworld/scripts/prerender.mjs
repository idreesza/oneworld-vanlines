// Post-build prerender step. Runs after the client build and the SSR build.
// For each public route it renders static HTML and writes it into the static
// publish directory (dist/public) as <route>/index.html, so the static deploy
// serves real, crawlable content. The SPA rewrite (/* -> /index.html) remains
// the fallback for any route without a prerendered file.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const clientDir = path.join(root, "dist", "public");
const templatePath = path.join(clientDir, "index.html");

// Blog content lives in the database at runtime, but the bundled JSON in the
// api-server artifact is its source of truth (the server upserts it on startup).
// Reading that JSON here lets us enumerate every published post and prerender a
// real /blog/:slug page at static build time without any live API/DB access, so
// new posts get prerendered automatically on the next build.
const blogJsonPath = path.resolve(
  root,
  "..",
  "api-server",
  "src",
  "data",
  "blog_posts.json",
);

function loadBlogPosts() {
  if (!fs.existsSync(blogJsonPath)) {
    console.warn(`prerender: blog source ${blogJsonPath} not found, skipping blog posts`);
    return [];
  }
  const raw = JSON.parse(fs.readFileSync(blogJsonPath, "utf-8"));
  return raw
    .filter((p) => p.published_at)
    .map((p, i) => ({
      id: i + 1,
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt,
      content: p.content,
      category: p.category,
      tags: p.tags ?? [],
      featuredImage: p.featured_image ?? null,
      isFeatured: p.is_featured ?? false,
      metaTitle: p.meta_title ?? null,
      metaDescription: p.meta_description ?? null,
      publishedAt: p.published_at ?? null,
      createdAt: p.created_at ?? p.published_at,
      updatedAt: p.updated_at ?? p.published_at,
    }));
}

const template = fs.readFileSync(templatePath, "utf-8");

if (!template.includes("<!--SSR_HEAD-->")) {
  throw new Error("prerender: <!--SSR_HEAD--> placeholder missing from built index.html");
}
if (!template.includes('<div id="root"></div>')) {
  throw new Error('prerender: <div id="root"></div> mount node missing from built index.html');
}

const { render, routesToPrerender } = await import(
  path.join(root, "dist", "server", "entry-server.js")
);

// react-helmet-async@3 (the fork pinned here) renders the head tags it manages
// (title/meta/link and the JSON-LD script) INLINE into the rendered body during
// SSR, instead of only collecting them into the helmet context. Those tags must
// live in <head> to be useful for crawlers, so we pull them out of the body and
// relocate them into the <!--SSR_HEAD--> slot. No app component renders bare
// <title>/<meta>/<link>/ld+json <script> elements, so this only moves the
// helmet output. If a future helmet version populates the context instead, we
// prefer that and still strip any body copies to avoid duplicates.
function extractHelmetTags(body) {
  const patterns = [
    /<title[^>]*>[\s\S]*?<\/title>/gi,
    /<meta\b[^>]*?\/?>/gi,
    /<link\b[^>]*?\/?>/gi,
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi,
  ];
  const tags = [];
  let stripped = body;
  for (const re of patterns) {
    tags.push(...(stripped.match(re) ?? []));
    stripped = stripped.replace(re, "");
  }
  return { headTags: tags.join("\n    "), body: stripped };
}

// Renders one route, relocates helmet head tags, asserts head invariants, and
// writes <route>/index.html. `blogPost`, when provided, is passed to render so
// the page renders from a seeded query cache instead of fetching at build time.
function renderPage(url, blogPost) {
  return render(url, blogPost).then(({ html, head: contextHead }) => {
    const { headTags, body } = extractHelmetTags(html);
    const head = contextHead.trim() ? contextHead : headTags;
    if (!head.trim()) {
      throw new Error(`prerender: no head tags produced for ${url}`);
    }
    const page = template
      .replace("<!--SSR_HEAD-->", head)
      .replace('<div id="root"></div>', `<div id="root">${body}</div>`);

    // Guard the helmet relocation: the finished page must have exactly one
    // <title> (in <head>, none leaked into <body>) and a per-route canonical.
    // Fail the build loudly if either invariant breaks, instead of silently
    // shipping pages with missing or duplicated head metadata.
    const titleCount = (page.match(/<title[^>]*>/gi) ?? []).length;
    if (titleCount !== 1) {
      throw new Error(`prerender: expected exactly 1 <title> for ${url}, found ${titleCount}`);
    }
    if (!/<link[^>]+rel=["']canonical["']/i.test(page)) {
      throw new Error(`prerender: missing canonical <link> for ${url}`);
    }

    const outPath =
      url === "/"
        ? path.join(clientDir, "index.html")
        : path.join(clientDir, url.replace(/^\//, ""), "index.html");

    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, page, "utf-8");
  });
}

let count = 0;
for (const url of routesToPrerender) {
  await renderPage(url);
  count++;
}

const blogPosts = loadBlogPosts();
for (const post of blogPosts) {
  await renderPage(`/blog/${post.slug}`, post);
  count++;
}

console.log(
  `prerender: wrote ${count} static HTML pages to dist/public (${blogPosts.length} blog posts)`,
);
