import { db } from "@workspace/db";
import { blogPostsTable, faqsTable } from "@workspace/db";
import { eq, asc, notInArray } from "drizzle-orm";
import { logger } from "./logger";
import blogPostsData from "../data/blog_posts.json";
import faqsData from "../data/faqs.json";

/**
 * Sync blog posts from the bundled JSON on startup.
 * The JSON file is the source of truth for blog content, so every post is
 * upserted by slug on each startup. This guarantees new posts are inserted and
 * edited posts (title, meta, content) are refreshed in both dev and production
 * on the next deploy, without requiring a manual database seed.
 *
 * Retired/redirected posts (`_retired` / `_redirect_to` in the JSON) are
 * excluded from upsert AND actively deleted from the DB if they were
 * previously seeded, so consolidated duplicates don't keep serving from
 * stale rows after retirement.
 */
export async function seedBlogPosts() {
  try {
    const allEntries = blogPostsData as Array<{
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
    }>;
    const posts = allEntries.filter((p) => !p._redirect_to && !p._retired);
    const activeSlugs = posts.map((p) => p.slug);

    if (activeSlugs.length > 0) {
      const deleted = await db
        .delete(blogPostsTable)
        .where(notInArray(blogPostsTable.slug, activeSlugs))
        .returning({ slug: blogPostsTable.slug });
      if (deleted.length > 0) {
        logger.info({ removed: deleted.map((d) => d.slug) }, "Removed retired/stale blog posts from DB");
      }
    }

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

/**
 * Sync FAQs from the bundled JSON on startup.
 * The JSON file is the source of truth for FAQ content, so every FAQ is
 * upserted by question text on each startup. This guarantees new or edited
 * FAQs are reflected in both dev and production on the next deploy without
 * a manual database seed.
 */
export async function seedFaqs() {
  try {
    const faqs = faqsData as Array<{
      question: string;
      answer: string;
      category: string;
      sort_order: number;
    }>;

    let synced = 0;
    for (const f of faqs) {
      const existing = await db
        .select({ id: faqsTable.id })
        .from(faqsTable)
        .where(eq(faqsTable.question, f.question))
        .limit(1);

      if (existing.length) {
        await db
          .update(faqsTable)
          .set({ answer: f.answer, category: f.category, sortOrder: f.sort_order })
          .where(eq(faqsTable.id, existing[0]!.id));
      } else {
        await db.insert(faqsTable).values({
          question: f.question,
          answer: f.answer,
          category: f.category,
          sortOrder: f.sort_order,
        });
      }
      synced++;
    }

    logger.info({ synced, total: faqs.length }, "Synced FAQs from JSON");
  } catch (err) {
    logger.error({ err }, "Failed to sync FAQs");
  }
}
