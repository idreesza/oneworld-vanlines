import { db } from "@workspace/db";
import { blogPostsTable } from "@workspace/db";
import { logger } from "./logger";
import blogPostsData from "../data/blog_posts.json";

/**
 * Auto-seed blog posts on startup if table is empty.
 * This ensures production deployments have all blog content without
 * requiring manual database seeding.
 */
export async function seedBlogPosts() {
  try {
    const existing = await db
      .select({ id: blogPostsTable.id })
      .from(blogPostsTable)
      .limit(1);

    if (existing.length > 0) {
      logger.info({ count: existing.length }, "Blog posts already seeded, skipping");
      return;
    }

    const posts = blogPostsData as Array<{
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
    }>;

    let inserted = 0;
    for (const p of posts) {
      await db.insert(blogPostsTable).values({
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
      }).onConflictDoNothing({ target: blogPostsTable.slug });
      inserted++;
    }

    logger.info({ inserted, total: posts.length }, "Auto-seeded blog posts");
  } catch (err) {
    logger.error({ err }, "Failed to auto-seed blog posts");
  }
}
