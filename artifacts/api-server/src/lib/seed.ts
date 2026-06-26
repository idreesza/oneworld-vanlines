import { db } from "@workspace/db";
import { blogPostsTable } from "@workspace/db";
import { logger } from "./logger";
import blogPostsData from "../data/blog_posts.json";

/**
 * Sync blog posts from the bundled JSON on startup.
 * The JSON file is the source of truth for blog content, so every post is
 * upserted by slug on each startup. This guarantees new posts are inserted and
 * edited posts (title, meta, content) are refreshed in both dev and production
 * on the next deploy, without requiring a manual database seed.
 */
export async function seedBlogPosts() {
  try {
    const posts = (blogPostsData as Array<{
      slug: string;
      title: string;
      excerpt: string;
      category: string;
      tags: string[];
      featured_image: string;
      is_featured: boolean;
      meta_title: string;
      meta_description: string;
      content: string;
      published_at: string | null;
      _redirect_to?: string;
      _retired?: boolean;
    }>).filter((p) => !p._redirect_to && !p._retired);

    let synced = 0;
    for (const p of posts) {
      const values = {
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: p.content,
        category: p.category,
        tags: p.tags,
        featuredImage: p.featured_image,
        isFeatured: p.is_featured,
        metaTitle: p.meta_title,
        metaDescription: p.meta_description,
        publishedAt: p.published_at ? new Date(p.published_at) : null,
      };
      await db.insert(blogPostsTable).values(values).onConflictDoUpdate({
        target: blogPostsTable.slug,
        set: {
          title: values.title,
          excerpt: values.excerpt,
          content: values.content,
          category: values.category,
          tags: values.tags,
          featuredImage: values.featuredImage,
          isFeatured: values.isFeatured,
          metaTitle: values.metaTitle,
          metaDescription: values.metaDescription,
          publishedAt: values.publishedAt,
        },
      });
      synced++;
    }

    logger.info({ synced, total: posts.length }, "Synced blog posts from JSON");
  } catch (err) {
    logger.error({ err }, "Failed to sync blog posts");
  }
}
