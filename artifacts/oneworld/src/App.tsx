import { Switch, Route, Router as WouterRouter, Redirect } from 'wouter';
import { ClerkProvider, Show, useClerk } from '@clerk/react';
import { QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { queryClient } from "@/lib/queryClient";
import { lazy, Suspense, useEffect, useRef } from "react";
import { useLocation } from "wouter";
// Public pages — all lazy for code-splitting; Home no longer eager
const Home = lazy(() => import("@/pages/public/Home"));
const Calculator = lazy(() => import("@/pages/public/Calculator"));
const Services = lazy(() => import("@/pages/public/Services"));
const ServiceDetail = lazy(() => import("@/pages/public/ServiceDetail"));
const About = lazy(() => import("@/pages/public/About"));
const Contact = lazy(() => import("@/pages/public/Contact"));
const Areas = lazy(() => import("@/pages/public/Areas"));
const Gallery = lazy(() => import("@/pages/public/Gallery"));
const Faq = lazy(() => import("@/pages/public/Faq"));
const Blog = lazy(() => import("@/pages/public/Blog"));
const BlogPost = lazy(() => import("@/pages/public/BlogPost"));
const Payment = lazy(() => import("@/pages/public/Payment"));
const Privacy = lazy(() => import("@/pages/public/Privacy"));
const Terms = lazy(() => import("@/pages/public/Terms"));
const Cookies = lazy(() => import("@/pages/public/Cookies"));
const MovingChecklist = lazy(() => import("@/pages/public/MovingChecklist"));
const CityLanding = lazy(() => import("@/pages/public/CityLanding"));
const Paperwork = lazy(() => import("@/pages/public/Paperwork"));
const BillOfLading = lazy(() => import("@/pages/public/BillOfLading"));

// Auth pages
const SignInPage = lazy(() => import("@/pages/auth/SignIn"));
const SignUpPage = lazy(() => import("@/pages/auth/SignUp"));

// Admin pages
const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
const AdminLeads = lazy(() => import("@/pages/admin/LeadsList"));
const AdminLeadDetail = lazy(() => import("@/pages/admin/LeadDetail"));
const AdminWorkers = lazy(() => import("@/pages/admin/WorkersList"));
const AdminJobs = lazy(() => import("@/pages/admin/JobsList"));
const BlogManager = lazy(() => import("@/pages/admin/BlogManager"));
const FaqManager = lazy(() => import("@/pages/admin/FaqManager"));
const PricingRules = lazy(() => import("@/pages/admin/PricingRules"));
const PaperworkList = lazy(() => import("@/pages/admin/PaperworkList"));

// Worker portal
const WorkerDashboard = lazy(() => import("@/pages/worker/WorkerDashboard"));

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function stripBase(path: string): string {
  return basePath && path.startsWith(basePath)
    ? path.slice(basePath.length) || "/"
    : path;
}

if (!clerkPubKey) {
  throw new Error('Missing VITE_CLERK_PUBLISHABLE_KEY');
}

const clerkAppearance = {
  cssLayerName: "clerk",
  variables: {
    colorPrimary: "hsl(222 47% 11%)",
    colorBackground: "white",
    fontFamily: "'DM Sans', sans-serif",
  },
  elements: {
    rootBox: "w-full flex justify-center",
    cardBox: "bg-white rounded-xl shadow-lg border border-border w-[440px] max-w-full overflow-hidden",
  },
};

function ClerkQueryClientCacheInvalidator() {
  const { addListener } = useClerk();
  const qc = useQueryClient();
  const prevUserIdRef = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const unsubscribe = addListener(({ user }) => {
      const userId = user?.id ?? null;
      if (prevUserIdRef.current !== undefined && prevUserIdRef.current !== userId) {
        qc.clear();
      }
      prevUserIdRef.current = userId;
    });
    return unsubscribe;
  }, [addListener, qc]);
  return null;
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Show when="signed-in">{children}</Show>
      <Show when="signed-out"><Redirect to="/sign-in" /></Show>
    </>
  );
}

// Old blog slugs from previous site versions → closest current published post.
// Fixes GSC "Crawled – currently not indexed" entries for URLs that no longer exist.
// Every value MUST be a real published slug in artifacts/api-server/src/data/blog_posts.json.
const BLOG_REDIRECTS: Record<string, string> = {
  "seasonal-moving-tips--what-to-know-before-you-go": "seasonal-moving-tips-for-every-time-of-year",
  "how-to-use-a-moving-cost-estimation-tool-for-accurate-quotes": "how-to-use-ai-accurate-moving-cost-estimation",
  "packing-services-in-frisco--tx--what-to-expect-and-how-to-choose": "packing-unpacking-services",
  "top-tips-for-a-stress-free-holiday-season-move-in-frisco--tx": "best-time-of-year-to-move-in-texas-2026",
  "comparing-local-moving-companies-in-austin--what-sets-one-world-van-lines-apart": "comparing-moving-companies-one-world",
  "comparing-moving-companies-in-dallas--what-sets-one-world-van-lines-apart": "comparing-moving-companies-one-world",
  "top-5-benefits-of-using-ai-for-your-next-move": "how-to-use-ai-accurate-moving-cost-estimation",
  "long-distance-moving-across-the-usa--expert-advice-and-tips": "long-distance-moving-from-texas-what-to-expect-2026",
  "the-ultimate-guide-to-long-distance-moving-from-texas": "long-distance-moving-from-texas-what-to-expect-2026",
  "moving-pianos-and-safes--specialized-services-explained": "moving-pianos-safes-specialized-services",
  "top-10-tips-for-moving-a-piano-safely-in-austin": "moving-pianos-safes-specialized-services",
  "expert-tips-for-safe-and-efficient-piano-moving": "moving-pianos-safes-specialized-services",
  "how-to-decide-the-right-tip-for-your-movers": "tipping-movers-in-texas-etiquette-guide-2026",
  "how-much-should-you-tip-your-movers": "tipping-movers-in-texas-etiquette-guide-2026",
  "seasonal-moving-tips--preparing-for-a-summer-move-in-fort-worth": "seasonal-moving-tips-for-every-time-of-year",
  "seasonal-moving-tips--best-times-to-move-in-texas": "seasonal-moving-tips-for-every-time-of-year",
  "your-essential-guide-to-moving-preparation": "ultimate-moving-checklist-8-week-timeline-2026",
  "comprehensive-storage-solutions-in-frisco--texas--what-you-need-to-know": "comprehensive-storage-solutions-frisco-tx",
  "storage-solutions-for-moving--what-to-consider-when-storing-your-belongings": "storage-and-moving-dallas-tx",
  "why-choose-local-moving-companies-in-texas-over-brokers": "avoid-brokers-moving-company",
  "leveraging-dynamic-maps-for-accurate-moving-quotes": "how-to-use-ai-accurate-moving-cost-estimation",
  "frisco-tx-moving-services--what-to-expect-and-how-to-choose": "moving-companies-frisco-tx",
  "using-ai-powered-moving-tools-for-a-stress-free-relocation": "how-to-use-ai-accurate-moving-cost-estimation",
  "lead-capture-strategies-for-moving-services--using-ai-for-better-results": "how-to-use-ai-accurate-moving-cost-estimation",
  "relocating-with-pets--tips-for-a-smooth-transition": "moving-with-pets-complete-guide-happy-furry-friends",
  "how-much-does-it-cost-to-move-in-dallas-2025-guide": "how-much-does-it-cost-to-move-in-dallas-tx",
  // Duplicate-topic consolidation: retired posts → surviving canonical post.
  "moving-pianos-safes-antiques-specialty-guide-2026": "moving-pianos-safes-specialized-services",
  "how-to-accurately-estimate-moving-costs-with-ai": "how-to-use-ai-accurate-moving-cost-estimation",
  "top-benefits-ai-moving": "how-to-use-ai-accurate-moving-cost-estimation",
  "dynamic-maps-the-future-of-accurate-moving-quotes": "how-to-use-ai-accurate-moving-cost-estimation",
  "benefits-multistep-moving-cost-calculator": "how-to-use-ai-accurate-moving-cost-estimation",
};

function AppRoutes() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={clerkPubKey}
      proxyUrl={clerkProxyUrl}
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`}
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <TooltipProvider>
          <Suspense fallback={<div className="min-h-screen" />}>
          <Switch>
            {/* Public */}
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
            {/* Blog archive routes — path-based so each gets its own prerendered HTML.
                Must come BEFORE /blog/:slug so "category" and "page" segments don't
                match the post-slug pattern. More-specific routes first. */}
            <Route path="/blog/category/:catSlug/page/:pageNum" component={Blog} />
            <Route path="/blog/category/:catSlug" component={Blog} />
            <Route path="/blog/page/:pageNum" component={Blog} />
            {/* Old blog slugs from previous site (fix GSC "crawled - not indexed") → closest current post.
                Must come BEFORE /blog/:slug or the catch-all shadows them. */}
            {Object.entries(BLOG_REDIRECTS).map(([from, to]) => (
              <Route key={from} path={`/blog/${from}`}>
                <Redirect to={`/blog/${to}`} />
              </Route>
            ))}
            <Route path="/blog/:slug" component={BlogPost} />
            <Route path="/payment" component={Payment} />
            <Route path="/privacy" component={Privacy} />
            <Route path="/terms" component={Terms} />
            <Route path="/legal/cookies" component={Cookies} />
            <Route path="/moving-checklist" component={MovingChecklist} />
            <Route path="/locations/:city" component={CityLanding} />
            <Route path="/paperwork" component={Paperwork} />
            <Route path="/paperwork/bill-of-lading" component={BillOfLading} />

            {/* Redirects — old URLs from previous site versions */}
            <Route path="/our-gallery"><Redirect to="/gallery" /></Route>
            <Route path="/instant-moving-cost-estimates"><Redirect to="/calculator" /></Route>

            {/* Old removed URLs — redirect to the closest live page */}
            <Route path="/gallery-of-our-works"><Redirect to="/gallery" /></Route>
            <Route path="/unpublished" component={NotFound} />

            {/* Auth */}
            <Route path="/sign-in/*?" component={SignInPage} />
            <Route path="/sign-up/*?" component={SignUpPage} />

            {/* Worker portal */}
            <Route path="/worker">
              <ProtectedRoute><WorkerDashboard /></ProtectedRoute>
            </Route>

            {/* Admin */}
            <Route path="/admin">
              <ProtectedRoute><AdminDashboard /></ProtectedRoute>
            </Route>
            <Route path="/admin/leads">
              <ProtectedRoute><AdminLeads /></ProtectedRoute>
            </Route>
            <Route path="/admin/leads/:id">
              <ProtectedRoute><AdminLeadDetail /></ProtectedRoute>
            </Route>
            <Route path="/admin/workers">
              <ProtectedRoute><AdminWorkers /></ProtectedRoute>
            </Route>
            <Route path="/admin/jobs">
              <ProtectedRoute><AdminJobs /></ProtectedRoute>
            </Route>
            <Route path="/admin/blog">
              <ProtectedRoute><BlogManager /></ProtectedRoute>
            </Route>
            <Route path="/admin/faqs">
              <ProtectedRoute><FaqManager /></ProtectedRoute>
            </Route>
            <Route path="/admin/pricing">
              <ProtectedRoute><PricingRules /></ProtectedRoute>
            </Route>
            <Route path="/admin/paperwork">
              <ProtectedRoute><PaperworkList /></ProtectedRoute>
            </Route>

            <Route component={NotFound} />
          </Switch>
          </Suspense>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <HelmetProvider>
      <WouterRouter base={basePath}>
        <AppRoutes />
      </WouterRouter>
    </HelmetProvider>
  );
}

export default App;
