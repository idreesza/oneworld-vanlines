import { COMPANY_IMAGE, HQ_GEO, OPENING_HOURS_SPEC, SAME_AS } from "@/data/company-links";
import { GOOGLE_REVIEWS_URL } from "@/data/reviews";
import { AREA_SERVED_CITIES } from "@/data/area-served";
import { useState, useEffect, lazy, Suspense } from "react";
import { Link } from "wouter";
import { ArrowRight, CheckCircle2, Shield, Star, Award, MapPin, Phone, Clock, Truck, Package, ChevronRight, Users, TrendingUp, ThumbsUp } from "lucide-react";
import PublicLayout from "@/components/layout/PublicLayout";
import SeoHead from "@/components/SeoHead";
import HeroBackdrop from "@/components/HeroBackdrop";
import HeroQuoteBar, { GOLD } from "@/components/HeroQuoteBar";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";

const KineticGrid = lazy(() => import("@/components/interactive-grid/KineticGrid"));


// Real Google reviews from the company's Google Business Profile (all 5 stars),
// copied Dec 23, 2026. Text is verbatim; long reviews are cut at a sentence end.
// Do not add reviews that are not on the Google profile.
const testimonials = [
  { name: "Joseph K.", text: "This is the third time we\u2019ve hired One World Van Lines for moving our household and we have been extremely please with the professionalism, efficiency, honesty and value for money. We highly recommend them." },
  { name: "Samuel M.", text: "Excellent service from start to finish. Communication was clear, the team was professional, and everything was handled with care. The move went smoothly, and my items arrived safely and on time." },
  { name: "Alex", text: "I had a really good experience with One World Van Lines. They arrived on time and handled all my stuff very carefully. The team was polite and made the whole moving process easy and stressfree." },
  { name: "A2Z Moving", text: "Excellent moving company! The team was professional, friendly, and very careful with all of my belongings. They arrived on time, worked efficiently, and made the whole moving process easy and stress-free." },
  { name: "Jorge O.", text: "Amazing service from One World Van Lines! The entire experience was smooth and stress free from beginning to end. Everyone I dealt with was professional, friendly, helpful, and made the moving process so much easier." },
  { name: "Rocket Mail", text: "I had a great experience with One World Van Lines! From start to finish, they were professional, reliable, and handled everything with care. The team made the moving process feel so much easier and less stressful." },
];

const moreTestimonials = [
  { name: "Oswaldo O.", text: "I had a great experience with One World Van Lines! Moving can be extremely stressful, and I definitely had a lot on my mind throughout the process, but their team made everything so much easier for me." },
  { name: "360 Elegant Photo Booth", text: "Excellent service from start to finish! The team was quick, efficient, and handled everything with great care." },
  { name: "Saif A.", text: "had an incredible experience! Moving is usually so stressful, but these guys made it look easy. They arrived exactly on time and were extremely professional from the jump." },
  { name: "Maureen R.", text: "Excellent service! I would recommend One World Van Lines. My moving was very smooth and they were very professional. Thank you" },
  { name: "Amir B.", text: "Great company and service, I highly recommend! To check them out if you\u2019re moving and want to reduce the stress of moving." },
  { name: "Tawfiq A.", text: "Really great and professional team! Helped me move and you can tell these guys are experts" },
  { name: "Lisa E.", text: "Ray and his team were extremely careful and very polite. Highly recommend" },
  { name: "Mohamed G.", text: "The best moving company i ever worked with" },
  { name: "Yaya", text: "Amazing service and price and people to work with, highly recommended" },
];

const howItWorks = [
  { step: "01", title: "Get Your Price Range", desc: "Fill out the quick form or use our calculator. We generate a real estimate based on your inventory — not a generic quote that changes on move day." },
  { step: "02", title: "Confirm & Schedule", desc: "A relocation coordinator calls you within 1 hour to review details, answer questions, and lock in your move date and crew." },
  { step: "03", title: "We Handle Everything", desc: "Our crew arrives on time, works efficiently, and communicates with you through every step. You're updated in real time via WhatsApp." },
];

const serviceCards = [
  { slug: "residential", icon: Truck, title: "Residential Moving", desc: "Homes, condos, and apartments across Carrollton, DFW, Austin, and Houston." },
  { slug: "commercial", icon: Package, title: "Commercial & Office", desc: "Minimal downtime, after-hours options, and dedicated project management." },
  { slug: "long-distance", icon: MapPin, title: "Long-Distance", desc: "Dedicated trucks, GPS tracking, and fixed delivery windows. No sharing loads." },
  { slug: "packing", icon: CheckCircle2, title: "Packing Services", desc: "Full or partial packing with premium materials. Fragile items hand-wrapped." },
  { slug: "specialty", icon: Shield, title: "Specialty Items", desc: "Pianos, safes, antiques, fine art handled by trained specialists." },
  { slug: "storage", icon: Award, title: "Storage Solutions", desc: "Climate-controlled storage when your timeline doesn't perfectly align." },
];

const cities = [
  { name: "Carrollton", slug: "carrollton", isHQ: true },
  { name: "Plano", slug: "plano" },
  { name: "Frisco", slug: "frisco" },
  { name: "McKinney", slug: "mckinney" },
  { name: "Allen", slug: "allen" },
  { name: "Irving", slug: "irving" },
  { name: "Dallas", slug: "dallas" },
  { name: "Fort Worth", slug: "fort-worth" },
  { name: "Arlington", slug: "arlington" },
  { name: "Austin", slug: "austin" },
];

const metroCards = [
  { name: "Dallas-Fort Worth", href: "/locations/dallas", img: "/gallery-images/one-world-van-lines-dallas-fort-worth-movers-truck-home.webp", alt: "Movers loading a sofa and boxes into a One World Van Lines truck outside a brick and stone home" },
  { name: "Austin", href: "/locations/austin", img: "/gallery-images/one-world-van-lines-austin-warehouse-moving-truck.webp", alt: "Blue One World Van Lines moving truck beside a warehouse with the company sign" },
  { name: "Houston", href: "/locations/houston", img: "/gallery-images/moving-truck-fleet-one-world-van-lines-texas.jpg", alt: "One World Van Lines truck fleet in Texas" },
];

// Hero city names in each city's team colors (colors only, no logos or marks).
// The white edge keeps navy and red readable on the navy hero.
const CITY_COLORS = { dfw: "#003594", austin: "#BF5700", houston: "#A71930" };
const CITY_EDGE = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * 2 * Math.PI;
  return `${(Math.cos(a) * 0.055).toFixed(3)}em ${(Math.sin(a) * 0.055).toFixed(3)}em 0 #fff`;
}).join(", ");

function CityName({ color, children }: { color: string; children: string }) {
  return <span style={{ color, textShadow: CITY_EDGE }}>{children}</span>;
}

const HERO_PHOTOS = [
  "/gallery-images/moving-truck-fleet-one-world-van-lines-texas.jpg",
  "/gallery-images/oneworld-van-lines-blanket-plastic-wrap-fully-packed-truck-irving-tx-dfw-movers.jpg",
  "/gallery-images/professional-furniture-wrapping-dfw-movers.jpg",
];

export default function Home() {
  const [showAllReviews, setShowAllReviews] = useState(false);
  const visibleTestimonials = showAllReviews ? [...testimonials, ...moreTestimonials] : testimonials;
  // Guard lazy/Suspense from the SSR prerender path. `import.meta.env.SSR` is
  // statically true during the server/prerender build, so this branch is
  // dead-code-eliminated from that bundle entirely — KineticGrid's lazy()
  // import and its Suspense boundaries can never execute (and never throw the
  // "renderToString does not support Suspense" warning into the crawlable
  // HTML) no matter how state/effects behave. On the client, the effect fires
  // after hydration and mounts the canvas.
  const [clientMounted, setClientMounted] = useState(false);
  useEffect(() => { setClientMounted(true); }, []);
  const showKineticGrid = !import.meta.env.SSR && clientMounted;


  return (
    <PublicLayout>
      <SeoHead
        title="Carrollton, DFW & Austin Movers | One World Van Lines"
        description="Family-run movers in Carrollton serving DFW, Austin & Houston. Dedicated trucks for long-distance — no shared loads, fixed delivery windows. Quote in 2 minutes."
        canonical="/"
        schema={{
          "@context": "https://schema.org",
          "@type": "MovingCompany",
          "name": "One World Van Lines",
          "url": "https://oneworldvanlines.net",
          "logo": "https://oneworldvanlines.net/logo.jpg",
          "description": "Professional moving company serving DFW, Austin, Houston, and statewide Texas. Local and long-distance residential and commercial moving with licensed crews, owned trucks, and transparent pricing.",
          "telephone": "+1-972-884-4666",
          "identifier": [
            { "@type": "PropertyValue", "propertyID": "USDOT", "value": "2388619" },
            { "@type": "PropertyValue", "propertyID": "MC", "value": "820945" }
          ],
          "additionalProperty": [
            { "@type": "PropertyValue", "name": "USDOT Number", "value": "2388619" },
            { "@type": "PropertyValue", "name": "MC Number", "value": "820945" }
          ],
          "email": "Sales@oneworldvanlines.net",
          "address": {
            "@type": "PostalAddress",
            "streetAddress": "2305 Belt Line Rd Ste 120B",
            "addressLocality": "Carrollton",
            "addressRegion": "TX",
            "postalCode": "75006",
            "addressCountry": "US"
          },
          "geo": HQ_GEO,
          "areaServed": AREA_SERVED_CITIES,
          "serviceType": [
            "Local Moving", "Long Distance Moving",
            "Commercial Moving", "Packing Services", "Storage"
          ],
          "foundingDate": "2012",
          "image": COMPANY_IMAGE,
          "priceRange": "$$",
          "openingHoursSpecification": OPENING_HOURS_SPEC,
          "sameAs": SAME_AS
        }}
      />
      {/* ─── HERO (design B: call-first, navy + gold) ───────────── */}
      <section className="relative -mt-20 min-h-[calc(100dvh-2rem)] bg-[#0B1530] text-white overflow-hidden flex flex-col">
        {/* Preload the LCP hero image so mobile paints it ASAP */}
        <Helmet>
          <link rel="preload" as="image" href="/hero-three-trucks.webp" fetchPriority="high" />
        </Helmet>

        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 md:px-8 pt-24 md:pt-28 [text-shadow:0_1px_8px_rgba(11,21,48,0.9)] animate-in fade-in slide-in-from-bottom-6 duration-700">
          <h1 className="font-display uppercase tracking-tight leading-[0.95]">
            <span className="block text-sm md:text-base font-bold tracking-[0.2em] mb-2 md:mb-3" style={{ color: GOLD }}>
              Trusted movers in Carrollton, TX
            </span>
            <span className="block text-4xl sm:text-5xl lg:text-[clamp(3rem,8.5vh,5rem)] font-extrabold text-white">
              Moving in{" "}
              <span className="whitespace-nowrap"><CityName color={CITY_COLORS.dfw}>DFW</CityName>,</span>{" "}
              <CityName color={CITY_COLORS.austin}>Austin</CityName> or{" "}
              <span className="whitespace-nowrap"><CityName color={CITY_COLORS.dfw}>Hou</CityName><CityName color={CITY_COLORS.houston}>ston</CityName>?</span>
            </span>
          </h1>
          <p className="mt-2 md:mt-3 text-base md:text-xl text-white/90 font-medium">
            Talk to a real mover now. Free quote in minutes.
          </p>

          {/* Primary CTA: call. Secondary: jump to the quote bar */}
          <div className="mt-4 flex flex-col sm:flex-row sm:flex-wrap gap-2.5 sm:items-center">
            <a
              href="tel:9728844666"
              className="inline-flex items-center justify-center whitespace-nowrap gap-3 h-14 px-8 rounded-full text-[#0B1530] [text-shadow:none] font-display font-extrabold text-2xl tracking-wide shadow-[0_10px_30px_rgba(255,198,41,0.35)] hover:brightness-95 active:scale-[.98] transition"
              style={{ backgroundColor: GOLD }}
            >
              <Phone className="w-6 h-6" /> Call (972) 884-4666
            </a>
            <a
              href="#quote"
              className="inline-flex items-center justify-center whitespace-nowrap gap-2 h-11 sm:h-14 px-7 rounded-full border-2 border-white/80 bg-[#0B1530]/50 text-white font-bold text-base hover:bg-white/10 transition"
            >
              Get a quote online <ArrowRight className="w-5 h-5" />
            </a>
          </div>

          {/* Trust badges (real facts only) */}
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-1.5 text-sm font-semibold">
            <span className="inline-flex items-center gap-1.5"><Shield className="w-4 h-4" style={{ color: GOLD }} /> Licensed, Bonded &amp; Insured</span>
            <span className="inline-flex items-center gap-1.5 text-white/90">USDOT 2388619 · MC 820945</span>
          </div>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/90">
            <span className="font-semibold" style={{ color: GOLD }}>Long-distance?</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" style={{ color: GOLD }} /> Dedicated truck</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" style={{ color: GOLD }} /> No shared loads</span>
            <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" style={{ color: GOLD }} /> Fixed delivery windows</span>
          </p>
        </div>

        <HeroBackdrop />
        {/* Short laptop screens: the writing sits over the trucks, so shade the left side */}
        <div aria-hidden="true" className="hidden [@media(min-width:1024px)_and_(max-height:820px)]:block absolute inset-y-0 left-0 w-3/5 bg-gradient-to-r from-[#0B1530]/90 via-[#0B1530]/70 to-transparent pointer-events-none" />

        {/* Flat quote bar along the bottom of the hero */}
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 md:px-8 pt-3 pb-4 animate-in fade-in slide-in-from-bottom-6 duration-700">
          <p className="font-display uppercase font-bold tracking-wider text-lg mb-2 text-white [text-shadow:0_2px_8px_rgba(0,0,0,0.8)]">Or get your free quote online</p>
          <HeroQuoteBar />
        </div>
      </section>

      {/* ─── CITY CARDS ───────────────────────────────────────── */}
      <section className="py-16 md:py-20 bg-slate-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="font-display uppercase font-extrabold text-3xl md:text-4xl text-[#0B1530] text-center mb-10 tracking-tight">
            Local movers in three Texas metros
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {metroCards.map(m => (
              <div key={m.name} className="group bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow flex flex-col">
                <Link href={m.href} className="block relative h-52 overflow-hidden">
                  <img src={m.img} alt={m.alt} loading="lazy" decoding="async" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1530]/85 via-[#0B1530]/20 to-transparent" />
                  <span className="absolute bottom-4 left-5 font-display uppercase font-extrabold text-3xl text-white tracking-tight">{m.name}</span>
                </Link>
                <div className="p-5 flex items-center justify-between gap-3 mt-auto">
                  <Link href={m.href} className="text-sm font-semibold text-[#0B1530] hover:underline inline-flex items-center gap-1">
                    {m.name} movers <ChevronRight className="w-4 h-4" />
                  </Link>
                  <a href="tel:9728844666" className="inline-flex items-center gap-1.5 text-sm font-bold rounded-full px-4 py-2 text-[#0B1530] hover:brightness-95" style={{ backgroundColor: GOLD }}>
                    <Phone className="w-4 h-4" /> Call for a quote
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── NUMBERS BAND ─────────────────────────────────────── */}
      <section className="bg-[#0B1530] text-white py-12">
        <div className="max-w-6xl mx-auto px-4 grid md:grid-cols-3 gap-8 text-center">
          {[
            { big: "40+", label: "Cities served across Texas" },
            { big: "< 1 hr", label: "Quote reply, Mon–Sat 7am–9pm" },
            { big: "Dedicated truck", label: "No shared loads on long-distance moves" },
          ].map(item => (
            <div key={item.label}>
              <div className="font-display uppercase font-extrabold text-4xl md:text-5xl tracking-tight" style={{ color: GOLD }}>{item.big}</div>
              <div className="mt-1 text-white/75">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-background">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-3">Simple Process</p>
            <h2 className="text-4xl font-serif font-bold">How It Works</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8 relative">
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-0.5 bg-border" />
            {howItWorks.map((step) => (
              <div key={step.step} className="text-center">
                <div className="w-24 h-24 rounded-full bg-primary text-primary-foreground flex items-center justify-center mx-auto mb-6 font-serif text-3xl font-bold relative z-10">
                  {step.step}
                </div>
                <h3 className="text-xl font-serif font-bold mb-3">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-24 bg-muted/40">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-3">What We Offer</p>
            <h2 className="text-4xl font-serif font-bold">Comprehensive Moving Services</h2>
            <p className="text-muted-foreground text-lg mt-4 max-w-2xl mx-auto">Every service is backed by our trained crews, premium materials, and full accountability — from Carrollton to anywhere in Texas.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {serviceCards.map((service) => {
              const Icon = service.icon;
              return (
                <div key={service.slug}>
                  <Link href={`/services/${service.slug}`}>
                    <div className="group bg-background border border-border rounded-xl p-6 hover:border-primary hover:shadow-lg transition-all cursor-pointer h-full flex flex-col">
                      <div className="w-12 h-12 bg-secondary/60 rounded-lg flex items-center justify-center mb-4">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                      <h3 className="font-serif font-bold text-lg mb-2 group-hover:text-primary transition-colors">{service.title}</h3>
                      <p className="text-muted-foreground text-sm leading-relaxed flex-1">{service.desc}</p>
                      <div className="flex items-center gap-1 text-primary text-sm font-medium mt-4">
                        View Our Services <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </div>
              );
            })}
          </div>
          <div className="text-center mt-10">
            <Link href="/services"><Button variant="outline" size="lg">View All Services</Button></Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="relative py-24 bg-primary text-primary-foreground overflow-hidden">
        {showKineticGrid && (
          <Suspense fallback={null}>
            <KineticGrid
              baseOpacity={0.12}
              gridSize={56}
              radius={260}
              dotSize={1.6}
            />
          </Suspense>
        )}
        <div className="relative z-10 max-w-7xl mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <p className="text-sm font-medium uppercase tracking-widest text-secondary mb-3">Why One World Van Lines</p>
              <h2 className="mb-6 font-serif font-bold text-[2.5rem] leading-[1.15] text-primary-foreground" style={{ width: "100%" }}>
                The Dallas Movers That Actually Show Up — Licensed, Bonded &amp; Insured
              </h2>
              <p className="text-primary-foreground/70 leading-relaxed mb-8">We're not a broker. We don't sell your move to the cheapest available crew. One World Van Lines is a licensed, bonded, and insured direct carrier — the same crew that gives your quote handles your move, with our trucks, on your timeline.</p>
              <div className="space-y-4">
                {[
                  { icon: Users, title: "Our People, Our Trucks", desc: "No third-party contractors. Every crew member is trained, background-checked, and employed by us." },
                  { icon: TrendingUp, title: "Transparent Price Ranges", desc: "We show you a realistic low and high before you book — not a bait price that jumps on move day." },
                  { icon: ThumbsUp, title: "Real-Time Communication", desc: "Get WhatsApp updates at every stage: crew departure, arrival, pickup completion, and delivery." },
                  { icon: Clock, title: "On-Time or We Make It Right", desc: "We show up when we say we will. If we're late without notice, we credit the delay." },
                ].map(item => {
                  const Icon = item.icon;
                  return (
                    <div key={item.title} className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-secondary/20 rounded-lg flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5 text-secondary" />
                      </div>
                      <div>
                        <div className="font-medium mb-0.5">{item.title}</div>
                        <div className="text-primary-foreground/60 text-sm">{item.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Founded", value: "2012" },
                { label: "Cities Covered", value: "40+" },
                { label: "States Served", value: "48+" },
                { label: "Quote Response", value: "< 1 hr" },
              ].map(item => (
                <div key={item.label} className="bg-primary-foreground/5 border border-primary-foreground/10 rounded-xl p-6 text-center">
                  <div className="text-4xl font-serif font-bold text-secondary mb-2">{item.value}</div>
                  <div className="text-primary-foreground/60 text-sm">{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-3">Customer Reviews</p>
            <h2 className="text-4xl font-serif font-bold">What Our Customers Say</h2>
            <div className="flex items-center justify-center gap-1 mt-4">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
              <span className="ml-2 text-muted-foreground font-medium">Trusted by families and businesses across Texas</span>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleTestimonials.map((t, i) => (
              <div key={i} className="bg-muted/40 border border-border rounded-xl p-6 flex flex-col">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed flex-1 mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-serif font-bold text-sm">{t.name[0]}</div>
                  <div>
                    <div className="font-medium text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground">Google review</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {!showAllReviews && (
            <div className="text-center mt-12">
              <Button size="lg" variant="outline" className="px-10 text-base" onClick={() => setShowAllReviews(true)}>
                Load More Reviews <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
          {GOOGLE_REVIEWS_URL && (
            <p className="text-center mt-6">
              <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
                Read all our reviews on Google
              </a>
            </p>
          )}
        </div>
      </section>

      {/* Cities We Serve */}
      <section className="py-20 bg-muted/30 border-t border-border">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground mb-3">Local Expertise</p>
            <h2 className="text-3xl font-serif font-bold">Cities We Serve</h2>
            <p className="text-muted-foreground mt-3">Headquartered in Carrollton — serving all of DFW, Greater Austin, and the Houston metro.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {cities.map(city => (
              <Link key={city.slug} href={`/locations/${city.slug}`}>
                <div className={`flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium transition-all hover:shadow-md cursor-pointer ${city.isHQ ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary hover:text-primary"}`}>
                  <MapPin className="w-3.5 h-3.5" />
                  {city.name}{city.isHQ ? " (HQ)" : ""}
                </div>
              </Link>
            ))}
            <Link href="/areas">
              <div className="flex items-center gap-2 px-5 py-2.5 rounded-full border border-dashed border-muted-foreground/40 text-sm text-muted-foreground hover:border-primary hover:text-primary transition-all cursor-pointer">
                View All 40+ Cities <ChevronRight className="w-4 h-4" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-secondary/30 border-t border-border">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-serif font-bold mb-4">Ready to Plan Your Move?</h2>
          <p className="text-muted-foreground text-lg mb-8">Get a real price range in 2 minutes — or call us directly. We're available 7am to 9pm CST, Monday through Saturday.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/calculator"><Button size="lg" className="px-10 text-base">Use the Calculator <ArrowRight className="w-4 h-4 ml-2" /></Button></Link>
            <a href="tel:9728844666"><Button size="lg" variant="outline" className="px-10 text-base"><Phone className="w-4 h-4 mr-2" /> (972) 884-4666</Button></a>
          </div>
          <p className="text-sm text-muted-foreground mt-6">Based in Carrollton, TX · Serving DFW, Greater Austin &amp; Houston · Licensed, Bonded &amp; Insured</p>
        </div>
      </section>
    </PublicLayout>
  );
}
