// Server entry used by the build-time prerender step (scripts/prerender.mjs).
// It renders each public route to a static HTML string so search crawlers
// receive fully-populated markup instead of an empty <div id="root">.
//
// NOTE: public page components are imported EAGERLY here (not via React.lazy as
// in App.tsx). renderToString cannot resolve lazy/Suspense boundaries, so the
// SSR route table is kept separate and deliberately mirrors the public routes
// in src/App.tsx. Keep the two in sync when public routes change.
import { renderToString } from "react-dom/server";
import { Router as WouterRouter, Switch, Route } from "wouter";
import { HelmetProvider, type HelmetServerState } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  getGetBlogPostQueryKey,
  getListBlogPostsQueryKey,
  getListBlogCategoriesQueryKey,
  getListFaqsQueryKey,
  type BlogPost as BlogPostModel,
  type BlogCategory,
  type ListBlogPosts200,
  type Faq as FaqModel,
} from "@/lib/content";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/public/Home";
import Calculator from "@/pages/public/Calculator";
import Services from "@/pages/public/Services";
import ServiceDetail, { serviceTypes } from "@/pages/public/ServiceDetail";
import About from "@/pages/public/About";
import Contact from "@/pages/public/Contact";
import Areas from "@/pages/public/Areas";
import Gallery from "@/pages/public/Gallery";
import Faq from "@/pages/public/Faq";
import Blog from "@/pages/public/Blog";
import Payment from "@/pages/public/Payment";
import Privacy from "@/pages/public/Privacy";
import Terms from "@/pages/public/Terms";
import Cookies from "@/pages/public/Cookies";
import MovingChecklist from "@/pages/public/MovingChecklist";
import BlogPost from "@/pages/public/BlogPost";
import CityLanding, { citySlugs } from "@/pages/public/CityLanding";
import MovingRoute, { routeSlugs } from "@/pages/public/MovingRoute";
import Paperwork from "@/pages/public/Paperwork";
import BillOfLading from "@/pages/public/BillOfLading";
import NotFound from "@/pages/not-found";

const basePath = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

export const routesToPrerender: string[] = [
  "/",
  "/about",
  "/services",
  "/areas",
  "/calculator",
  "/contact",
  "/faq",
  "/blog",
  "/gallery",
  "/payment",
  "/privacy",
  "/terms",
  "/legal/cookies",
  "/moving-checklist",
  "/paperwork",
  "/paperwork/bill-of-lading",
  ...serviceTypes.map((t) => `/services/${t}`),
  ...citySlugs.map((c) => `/locations/${c}`),
  ...routeSlugs.map((r) => `/routes/${r}`),
];

interface BlogArchive {
  postsData: ListBlogPosts200;
  categories: BlogCategory[];
  // When seeding a category-filtered archive, supply the category display name.
  categoryFilter?: string;
  // When seeding a paginated archive, supply the page number (default 1).
  pageNum?: number;
}

// `blogPost`, when supplied by the prerender step for a /blog/:slug route,
// seeds the React Query cache so BlogPost.tsx (which fetches via useGetBlogPost
// at runtime) renders synchronously from cache during renderToString — no live
// API/DB access is needed at static build time.
//
// `blogArchive`, when supplied for blog archive routes, seeds the blog list and
// category queries so the archive page renders real post cards and crawlable
// links in the prerendered HTML instead of the loading skeleton.
// Supply `blogArchive.categoryFilter` for /blog/category/:catSlug routes and
// `blogArchive.pageNum` for /blog/page/:num routes.
//
// `faqs`, when supplied for the /faq route, seeds the React Query cache so
// Faq.tsx renders the real question list and FAQPage JSON-LD in the initial
// HTML instead of the loading skeleton. This makes the page fully crawlable
// by search engines and AI bots without live API/DB access at build time.
export async function render(
  url: string,
  blogPost?: BlogPostModel,
  blogArchive?: BlogArchive,
  faqs?: FaqModel[],
): Promise<{ html: string; head: string }> {
  const helmetContext: { helmet?: HelmetServerState } = {};
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
  });

  if (blogPost) {
    queryClient.setQueryData(getGetBlogPostQueryKey(blogPost.slug), blogPost);
  }

  if (blogArchive) {
    const { categoryFilter, pageNum = 1, postsData, categories } = blogArchive;
    // Seed the archive query that matches Blog.tsx's useListBlogPosts call:
    // { category: selectedCategory|undefined, page, limit: 9 }
    queryClient.setQueryData(
      getListBlogPostsQueryKey({ category: categoryFilter, page: pageNum, limit: 9 }),
      postsData,
    );
    queryClient.setQueryData(
      getListBlogCategoriesQueryKey(),
      categories,
    );
  }

  if (faqs) {
    // Seed the "all FAQs" query (no category filter) — used by Faq.tsx for
    // both the visible list (when selectedCategory === "All") and the FAQPage
    // JSON-LD schema. Seeding both query keys lets renderToString produce the
    // full FAQ list and the structured-data script in the initial HTML.
    queryClient.setQueryData(getListFaqsQueryKey({}), faqs);
    queryClient.setQueryData(getListFaqsQueryKey(), faqs);
  }

  const html = renderToString(
    <HelmetProvider context={helmetContext}>
      <WouterRouter base={basePath} ssrPath={url}>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/calculator" component={Calculator} />
              <Route path="/services" component={Services} />
              <Route path="/services/:type" component={ServiceDetail} />
              <Route path="/about" component={About} />
              <Route path="/contact" component={Contact} />
              <Route path="/areas" component={Areas} />
              <Route path="/gallery" component={Gallery} />
              <Route path="/faq" component={Faq} />
              <Route path="/blog" component={Blog} />
              {/* Blog archive routes — must come before /blog/:slug.
                  More-specific combined route first. */}
              <Route path="/blog/category/:catSlug/page/:pageNum" component={Blog} />
              <Route path="/blog/category/:catSlug" component={Blog} />
              <Route path="/blog/page/:pageNum" component={Blog} />
              <Route path="/blog/:slug" component={BlogPost} />
              <Route path="/payment" component={Payment} />
              <Route path="/privacy" component={Privacy} />
              <Route path="/terms" component={Terms} />
              <Route path="/legal/cookies" component={Cookies} />
              <Route path="/moving-checklist" component={MovingChecklist} />
              <Route path="/locations/:city" component={CityLanding} />
              <Route path="/routes/:slug" component={MovingRoute} />
              <Route path="/paperwork" component={Paperwork} />
              <Route path="/paperwork/bill-of-lading" component={BillOfLading} />
              {/* Fallback: rendered for the static 404.html page */}
              <Route component={NotFound} />
            </Switch>
          </TooltipProvider>
        </QueryClientProvider>
      </WouterRouter>
    </HelmetProvider>,
  );

  const { helmet } = helmetContext;
  const head = [
    helmet?.title?.toString() ?? "",
    helmet?.meta?.toString() ?? "",
    helmet?.link?.toString() ?? "",
    helmet?.script?.toString() ?? "",
  ]
    .filter(Boolean)
    .join("\n    ");

  return { html, head };
}
