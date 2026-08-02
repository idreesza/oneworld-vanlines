import { useMemo } from "react";
import { Link, useParams } from "wouter";
import { useListBlogPosts, getListBlogPostsQueryKey, useListBlogCategories, getListBlogCategoriesQueryKey } from "@workspace/api-client-react";
import PublicLayout from "@/components/layout/PublicLayout";
import SeoHead from "@/components/SeoHead";
import NotFound from "@/pages/not-found";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Star } from "lucide-react";

export function categoryToSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

function buildBlogUrl(category?: string, page?: number): string {
  const slug = category ? categoryToSlug(category) : undefined;
  if (slug && page && page > 1) return `/blog/category/${slug}/page/${page}`;
  if (slug) return `/blog/category/${slug}`;
  if (page && page > 1) return `/blog/page/${page}`;
  return "/blog";
}

export default function Blog() {
  const params = useParams<{ catSlug?: string; pageNum?: string }>();
  const catSlug = params.catSlug;
  const page = params.pageNum ? Math.max(1, parseInt(params.pageNum, 10) || 1) : 1;

  const { data: categories } = useListBlogCategories({ query: { queryKey: getListBlogCategoriesQueryKey() } });

  const selectedCategory = useMemo(() => {
    if (!catSlug || !categories) return undefined;
    return categories.find((c) => categoryToSlug(c.name) === catSlug)?.name;
  }, [catSlug, categories]);

  const { data: postsData, isLoading } = useListBlogPosts(
    { category: selectedCategory, page, limit: 9 },
    { query: { queryKey: getListBlogPostsQueryKey({ category: selectedCategory, page, limit: 9 }) } }
  );

  const posts = postsData?.posts ?? [];
  const total = postsData?.total ?? 0;
  const totalPages = Math.ceil(total / 9);

  const categoriesLoaded = categories !== undefined;
  const isInvalidCategory = catSlug !== undefined && categoriesLoaded && selectedCategory === undefined;
  const isOutOfRangePage = !isLoading && postsData !== undefined && totalPages > 0 && page > totalPages;

  if (isInvalidCategory || isOutOfRangePage) {
    return <NotFound />;
  }

  const isPaginated = page > 1;

  const canonicalPath = catSlug
    ? isPaginated ? `/blog/category/${catSlug}/page/${page}` : `/blog/category/${catSlug}`
    : isPaginated ? `/blog/page/${page}` : `/blog`;

  const pageTitle = catSlug && selectedCategory
    ? `${selectedCategory} Moving Articles | One World Van Lines Blog`
    : isPaginated
      ? `Moving Blog — Page ${page} | One World Van Lines`
      : "Moving Tips & Guides Blog | One World Van Lines";

  const pageDescription = catSlug && selectedCategory
    ? `Browse all ${selectedCategory.toLowerCase()} articles from One World Van Lines — expert moving guides for DFW, Austin, and Houston.`
    : "Expert moving tips, city guides and packing advice from One World Van Lines — your DFW, Greater Austin, and Houston moving company. Plan a smoother, stress-free move.";

  return (
    <PublicLayout>
      <SeoHead
        title={pageTitle}
        description={pageDescription}
        canonical={canonicalPath}
        noIndex={isPaginated}
        schema={!isPaginated && !catSlug ? [
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            "name": "One World Van Lines Moving Blog",
            "description": "Expert moving tips, city guides, and packing advice for DFW, Greater Austin, and Houston moves.",
            "url": "https://oneworldvanlines.net/blog",
            "publisher": {
              "@type": "Organization",
              "name": "One World Van Lines",
              "url": "https://oneworldvanlines.net",
              "logo": "https://oneworldvanlines.net/logo.jpg"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://oneworldvanlines.net/" },
              { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://oneworldvanlines.net/blog" }
            ]
          }
        ] : catSlug && selectedCategory ? [
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "itemListElement": [
              { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://oneworldvanlines.net/" },
              { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://oneworldvanlines.net/blog" },
              { "@type": "ListItem", "position": 3, "name": selectedCategory, "item": `https://oneworldvanlines.net/blog/category/${catSlug}` }
            ]
          }
        ] : undefined}
      />
      <div className="max-w-7xl mx-auto px-4 pt-10 md:pt-12 pb-20">
        <div className="text-center mb-12">
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-4">Moving Insights</p>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">
            {catSlug && selectedCategory ? `${selectedCategory} Articles` : "Moving Blog"}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {catSlug && selectedCategory
              ? `All ${selectedCategory.toLowerCase()} guides and tips from One World Van Lines.`
              : "Expert guides, local area insights, and practical tips for DFW, Austin, and Houston moves."}
          </p>
        </div>

        <nav className="flex flex-wrap gap-2 justify-center mb-10" aria-label="Blog categories">
          <Link
            href={buildBlogUrl()}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${!catSlug ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"}`}
          >
            All Articles
          </Link>
          {(categories ?? []).map(cat => (
            <Link
              key={cat.slug}
              href={buildBlogUrl(cat.name)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${catSlug === categoryToSlug(cat.name) ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70"}`}
            >
              {cat.name} ({cat.postCount})
            </Link>
          ))}
        </nav>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">No posts found. Check back soon.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map(post => (
              <Link key={post.slug} href={`/blog/${post.slug}`}>
                <div className="group border border-border rounded-xl overflow-hidden hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full flex flex-col">
                  <div className="bg-gradient-to-br from-primary/10 to-secondary/30 h-40 flex items-center justify-center">
                    {post.isFeatured && <div className="absolute top-4 left-4"><Badge className="bg-primary text-primary-foreground gap-1"><Star className="w-3 h-3" /> Featured</Badge></div>}
                    <span className="text-4xl font-serif font-bold text-primary/20">{post.title[0]}</span>
                  </div>
                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="secondary" className="text-xs">{post.category}</Badge>
                    </div>
                    <h3 className="font-serif font-bold text-lg mb-2 group-hover:text-primary transition-colors line-clamp-2">{post.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed flex-1 line-clamp-3">{post.excerpt}</p>
                    <div className="flex items-center gap-1 text-primary text-sm font-medium mt-4">
                      Read article <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <nav className="flex justify-center gap-2 mt-12" aria-label="Blog pagination">
            <Link
              href={buildBlogUrl(selectedCategory, page - 1)}
              aria-disabled={page === 1}
              className={`px-4 py-2 rounded border border-border hover:bg-muted text-sm ${page === 1 ? "opacity-40 pointer-events-none" : ""}`}
            >
              Previous
            </Link>
            {[...Array(totalPages)].map((_, i) => (
              <Link
                key={i}
                href={buildBlogUrl(selectedCategory, i + 1)}
                className={`px-4 py-2 rounded border text-sm ${page === i + 1 ? "bg-primary text-primary-foreground border-primary" : "border-border hover:bg-muted"}`}
              >
                {i + 1}
              </Link>
            ))}
            <Link
              href={buildBlogUrl(selectedCategory, page + 1)}
              aria-disabled={page === totalPages}
              className={`px-4 py-2 rounded border border-border hover:bg-muted text-sm ${page === totalPages ? "opacity-40 pointer-events-none" : ""}`}
            >
              Next
            </Link>
          </nav>
        )}
      </div>
    </PublicLayout>
  );
}
