// Writes the static JSON files the browser loads for the blog and FAQ pages
// into public/content/ (git-ignored, regenerated on every dev start and build):
//   content/blog/index.json        all published posts WITHOUT the body (lists)
//   content/blog/posts/<slug>.json one full post per file (article pages)
//   content/faqs.json              all FAQs
// Splitting the posts keeps each page's download small; the full blog source
// is ~0.5 MB and would otherwise ship to every visitor of a blog page.
import fs from "node:fs";
import path from "node:path";
import { root, loadBlogPosts, loadFaqs } from "./content-lib.mjs";

const outDir = path.join(root, "public", "content");
fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(path.join(outDir, "blog", "posts"), { recursive: true });

const posts = loadBlogPosts();
const index = posts.map(({ content: _content, ...rest }) => ({ ...rest, content: "" }));
fs.writeFileSync(path.join(outDir, "blog", "index.json"), JSON.stringify(index));
for (const post of posts) {
  fs.writeFileSync(path.join(outDir, "blog", "posts", `${post.slug}.json`), JSON.stringify(post));
}
fs.writeFileSync(path.join(outDir, "faqs.json"), JSON.stringify(loadFaqs()));

console.log(`gen-content: wrote ${posts.length} blog posts + FAQs to public/content`);
