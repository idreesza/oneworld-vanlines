import { useParams, Link } from "wouter";
import { relatedPagesForPost } from "@/data/blog-crosslinks";
import { useGetBlogPost, getGetBlogPostQueryKey } from "@workspace/api-client-react";
import PublicLayout from "@/components/layout/PublicLayout";
import SeoHead from "@/components/SeoHead";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ArrowRight } from "lucide-react";

function renderContentWithLinks(text: string) {
  const parts = text.split(/(\[\[.*?\|.*?\]\])/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[\[(.*?)\|(.*?)(\|new)?\]\]$/);
    if (match) {
      const [, label, path, isNew] = match;
      const isExternal = path.startsWith("http");
      if (isExternal) {
        return (
          <a key={i} href={path} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">
            {label}
          </a>
        );
      }
      return (
        <Link key={i} href={path} className="text-primary hover:underline font-medium">
          {label}{isNew ? " (new)" : ""}
        </Link>
      );
    }
    return part;
  });
}

function stripMarkup(text: string): string {
  return text
    .replace(/\[\[(.*?)\|.*?\]\]/g, "$1")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/^- /, "")
    .trim();
}

function extractFaqs(content: string): { q: string; a: string }[] {
  const lines = content.split("\n");
  const faqs: { q: string; a: string }[] = [];
  let inFaq = false;
  let currentQ: string | null = null;
  let answerParts: string[] = [];
  const flush = () => {
    if (currentQ && answerParts.length) {
      faqs.push({ q: currentQ, a: answerParts.join(" ").replace(/\s+/g, " ").trim() });
    }
    currentQ = null;
    answerParts = [];
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("## ")) {
      flush();
      inFaq = /frequently asked questions/i.test(line);
      continue;
    }
    if (!inFaq) continue;
    if (line.startsWith("### ")) {
      flush();
      currentQ = stripMarkup(line.slice(4));
      continue;
    }
    if (line === "") continue;
    if (line.startsWith("<!--")) continue;
    if (currentQ) answerParts.push(stripMarkup(line));
  }
  flush();
  return faqs;
}

function getRelatedPosts(currentSlug: string, category: string) {
  const suggestions: Record<string, { title: string; slug: string }[]> = {
    "DFW Moving Guides": [
      { title: "Moving to Austin, TX in 2026", slug: "moving-to-austin-tx-2026-relocation-guide" },
      { title: "Moving to Houston, TX in 2026", slug: "moving-to-houston-tx-2026-relocation-guide" },
      { title: "Long-Distance Moving from Texas", slug: "long-distance-moving-from-texas-what-to-expect-2026" },
      { title: "Dallas High-Rise & Apartment Moving Guide", slug: "dallas-high-rise-and-apartment-moving-guide-2026" },
    ],
    "Austin Moving Guides": [
      { title: "Moving to Frisco, TX in 2026", slug: "moving-to-frisco-tx-2026-relocation-guide" },
      { title: "Moving to Houston, TX in 2026", slug: "moving-to-houston-tx-2026-relocation-guide" },
      { title: "Moving from Dallas to Austin", slug: "moving-from-dallas-to-austin-2026-guide" },
      { title: "Long-Distance Moving from Texas", slug: "long-distance-moving-from-texas-what-to-expect-2026" },
    ],
    "Houston Moving Guides": [
      { title: "Moving to Dallas, TX in 2026", slug: "moving-to-dallas-tx-2026-relocation-guide" },
      { title: "Moving to Austin, TX in 2026", slug: "moving-to-austin-tx-2026-relocation-guide" },
      { title: "Moving to Frisco, TX in 2026", slug: "moving-to-frisco-tx-2026-relocation-guide" },
      { title: "Long-Distance Moving from Texas", slug: "long-distance-moving-from-texas-what-to-expect-2026" },
    ],
    "Long-Distance Moving": [
      { title: "Moving from Dallas to Austin", slug: "moving-from-dallas-to-austin-2026-guide" },
      { title: "Moving to Houston, TX in 2026", slug: "moving-to-houston-tx-2026-relocation-guide" },
      { title: "Tipping Movers in Texas", slug: "tipping-movers-in-texas-etiquette-guide-2026" },
      { title: "Seasonal Moving Tips", slug: "seasonal-moving-tips-for-every-time-of-year" },
    ],
    "Moving Tips": [
      { title: "Ultimate Moving Checklist", slug: "ultimate-moving-checklist-8-week-timeline-2026" },
      { title: "How to Pack Fragile Items", slug: "how-to-pack-fragile-items-without-losing-your-mind" },
      { title: "Moving Day Essentials Kit", slug: "moving-day-essentials-the-survival-kit-you-didnt-know-you-needed" },
      { title: "The Art of Stress-Free Moving", slug: "the-art-of-stress-free-moving-yes-it-exists" },
    ],
    "Packing & Prep": [
      { title: "How to Pack a House Room by Room", slug: "how-to-pack-a-house-room-by-room-2026" },
      { title: "Moving Day Essentials Kit", slug: "moving-day-essentials-the-survival-kit-you-didnt-know-you-needed" },
      { title: "Tips for Moving in the Rain", slug: "tips-for-moving-in-the-rain-dont-let-water-ruin-your-day" },
      { title: "Eco-Friendly Moving", slug: "eco-friendly-moving-how-to-go-green-on-moving-day" },
    ],
    "Commercial Moving": [
      { title: "Office & Commercial Moving Guide", slug: "office-and-commercial-moving-dfw-austin-guide-2026" },
      { title: "Moving to Dallas, TX in 2026", slug: "moving-to-dallas-tx-2026-relocation-guide" },
      { title: "Moving to Houston, TX in 2026", slug: "moving-to-houston-tx-2026-relocation-guide" },
      { title: "Understanding Moving Estimates", slug: "understanding-your-moving-estimate-no-sticker-shock" },
    ],
    "Specialty Moving": [
      { title: "Moving Pianos, Safes & Heavy Items", slug: "moving-pianos-safes-specialized-services" },
      { title: "Moving with Pets", slug: "moving-with-pets-complete-guide-happy-furry-friends" },
      { title: "Moving Day Essentials Kit", slug: "moving-day-essentials-the-survival-kit-you-didnt-know-you-needed" },
    ],
    default: [
      { title: "Moving to Frisco, TX in 2026", slug: "moving-to-frisco-tx-2026-relocation-guide" },
      { title: "Moving to Austin, TX in 2026", slug: "moving-to-austin-tx-2026-relocation-guide" },
      { title: "Moving to Houston, TX in 2026", slug: "moving-to-houston-tx-2026-relocation-guide" },
      { title: "Ultimate Moving Checklist", slug: "ultimate-moving-checklist-8-week-timeline-2026" },
    ],
  };
  const list = (suggestions[category] ?? suggestions.default).filter(r => r.slug !== currentSlug);
  return list.slice(0, 4);
}

export default function BlogPost() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useGetBlogPost(slug ?? "", { query: { enabled: !!slug, queryKey: getGetBlogPostQueryKey(slug ?? "") } });

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="max-w-3xl mx-auto px-4 pt-10 md:pt-12 pb-20">
          <Skeleton className="h-8 w-32 mb-8" />
          <Skeleton className="h-12 w-full mb-4" />
          <Skeleton className="h-6 w-48 mb-10" />
          <div className="space-y-4">{[...Array(8)].map((_, i) => <Skeleton key={i} className="h-4 w-full" />)}</div>
        </div>
      </PublicLayout>
    );
  }

  if (!post) {
    return (
      <PublicLayout>
        <SeoHead
          title="Post Not Found | One World Van Lines Blog"
          description="The blog post you're looking for doesn't exist or may have been moved."
          canonical="/blog"
          noIndex
        />
        <div className="max-w-3xl mx-auto px-4 pt-10 md:pt-12 pb-20 text-center">
          <h1 className="text-3xl font-serif font-bold mb-4">Post Not Found</h1>
          <Link href="/blog" className="text-primary hover:underline">Back to Blog</Link>
        </div>
      </PublicLayout>
    );
  }

  const seoTitle = post.metaTitle ?? `${post.title} | One World Van Lines Blog`;
  const seoDescription = post.metaDescription ?? post.excerpt;
  const seoImage = post.featuredImage ?? undefined;

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": post.title,
    "description": post.metaDescription ?? post.excerpt,
    "datePublished": post.publishedAt ?? undefined,
    "dateModified": post.updatedAt ?? post.publishedAt ?? undefined,
    ...(post.featuredImage ? { "image": post.featuredImage.startsWith("http") ? post.featuredImage : `https://oneworldvanlines.net${post.featuredImage}` } : {}),
    "author": {
      "@type": "Organization",
      "name": "One World Van Lines",
      "url": "https://oneworldvanlines.net"
    },
    "publisher": {
      "@type": "Organization",
      "name": "One World Van Lines",
      "logo": { "@type": "ImageObject", "url": "https://oneworldvanlines.net/logo.jpg" }
    },
    "mainEntityOfPage": { "@type": "WebPage", "@id": `https://oneworldvanlines.net/blog/${slug}` }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://oneworldvanlines.net/" },
      { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://oneworldvanlines.net/blog" },
      { "@type": "ListItem", "position": 3, "name": post.title, "item": `https://oneworldvanlines.net/blog/${slug}` }
    ]
  };

  const faqs = extractFaqs(post.content);
  const faqSchema = faqs.length > 0 ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(f => ({
      "@type": "Question",
      "name": f.q,
      "acceptedAnswer": { "@type": "Answer", "text": f.a }
    }))
  } : null;

  const schemas = faqSchema ? [articleSchema, breadcrumbSchema, faqSchema] : [articleSchema, breadcrumbSchema];

  return (
    <PublicLayout>
      <SeoHead
        title={seoTitle}
        description={seoDescription}
        canonical={`/blog/${slug}`}
        ogImage={seoImage}
        ogType="article"
        articlePublishedTime={post.publishedAt ?? undefined}
        articleModifiedTime={post.updatedAt}
        schema={schemas}
      />
      <div className="max-w-3xl mx-auto px-4 pt-10 md:pt-12 pb-20">
        <Link href="/blog" className="inline-flex items-center gap-2 text-muted-foreground text-sm hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>

        <div className="mb-4 flex items-center gap-3">
          <Badge variant="secondary">{post.category}</Badge>
          {post.publishedAt && <span className="text-muted-foreground text-sm">{new Date(post.publishedAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</span>}
        </div>

        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">{post.title}</h1>
        <p className="text-xl text-muted-foreground mb-10 leading-relaxed">{post.excerpt}</p>

        <div className="prose prose-slate max-w-none">
          {post.content.split("\n").map((para, i) => {
            if (para.startsWith("## ")) return <h2 key={i} className="text-2xl font-serif font-bold mt-8 mb-4">{para.slice(3)}</h2>;
            if (para.startsWith("### ")) return <h3 key={i} className="text-xl font-serif font-bold mt-6 mb-3">{para.slice(4)}</h3>;
            if (para.startsWith("- ")) return <li key={i} className="ml-4 text-muted-foreground">{renderContentWithLinks(para.slice(2))}</li>;
            if (para.trim() === "") return <br key={i} />;
            if (para.trim().startsWith("<!--")) return null;
            return <p key={i} className="text-muted-foreground leading-relaxed mb-4">{renderContentWithLinks(para)}</p>;
          })}
        </div>

        <div className="mt-12 border border-border rounded-xl p-6">
          <h3 className="font-serif font-bold text-lg mb-4">Continue Your Moving Journey</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Link href="/calculator" className="flex items-center gap-3 p-4 rounded-lg bg-secondary/40 hover:bg-secondary/60 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">$</div>
              <div>
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">Moving Cost Calculator</p>
                <p className="text-xs text-muted-foreground">Get a free estimate in seconds</p>
              </div>
            </Link>
            <Link href="/services" className="flex items-center gap-3 p-4 rounded-lg bg-secondary/40 hover:bg-secondary/60 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary"><ArrowRight className="w-4 h-4" /></div>
              <div>
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">Our Moving Services</p>
                <p className="text-xs text-muted-foreground">Residential, commercial & more</p>
              </div>
            </Link>
            <Link href="/areas" className="flex items-center gap-3 p-4 rounded-lg bg-secondary/40 hover:bg-secondary/60 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">TX</div>
              <div>
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">Service Areas</p>
                <p className="text-xs text-muted-foreground">DFW, Austin, Houston & beyond</p>
              </div>
            </Link>
            <Link href="/" className="flex items-center gap-3 p-4 rounded-lg bg-secondary/40 hover:bg-secondary/60 transition-colors group">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">H</div>
              <div>
                <p className="font-semibold text-sm group-hover:text-primary transition-colors">Homepage</p>
                <p className="text-xs text-muted-foreground">Get a free moving quote today</p>
              </div>
            </Link>
          </div>
        </div>

        {(() => {
          const pages = relatedPagesForPost(slug ?? "");
          if (pages.length === 0) return null;
          return (
            <div className="mt-12">
              <h3 className="font-serif font-bold text-lg mb-4">Our Services in This Area</h3>
              <div className="flex flex-wrap gap-3">
                {pages.map(p => (
                  <Link key={p.href} href={p.href} className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-border text-sm font-medium hover:border-primary/40 hover:text-primary transition-colors">
                    {p.label} <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ))}
              </div>
            </div>
          );
        })()}

        {(() => {
          const related = getRelatedPosts(slug ?? "", post.category);
          if (related.length === 0) return null;
          return (
            <div className="mt-12">
              <h3 className="font-serif font-bold text-lg mb-4">Related Reading</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {related.map(r => (
                  <Link key={r.slug} href={`/blog/${r.slug}`} className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/30 hover:shadow-sm transition-all group">
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
                    <span className="font-medium text-sm group-hover:text-primary transition-colors">{r.title}</span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })()}

        <div className="mt-16 bg-secondary/40 rounded-xl p-8 text-center">
          <h3 className="font-serif font-bold text-xl mb-2">Planning a move in {post.category.includes("Austin") ? "Austin" : post.category.includes("Houston") ? "Houston" : "DFW"}?</h3>
          <p className="text-muted-foreground text-sm mb-4">Get a free price range estimate or call us directly.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/calculator"><button className="px-6 py-3 bg-primary text-primary-foreground rounded font-semibold text-sm hover:bg-primary/90 transition-colors">Get a Quote</button></Link>
            <a href="tel:2544355877" className="px-6 py-3 border border-border rounded font-semibold text-sm hover:bg-muted transition-colors">Call (254) 435-5877</a>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
