import { COMPANY_IMAGE, HQ_GEO, OPENING_HOURS_SPEC, SAME_AS } from "@/data/company-links";
import { GOOGLE_REVIEWS, GOOGLE_REVIEWS_URL } from "@/data/reviews";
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


const testimonials = [
  { name: "Rachel T.", location: "Carrollton, TX", rating: 5, text: "OneWorld handled our 4-bedroom home move from Carrollton to Plano without a single scratch. The crew was professional, fast, and respectful of our space. Best moving experience we've ever had." },
  { name: "Marcus D.", location: "Frisco, TX", rating: 5, text: "From the initial quote to the last box unloaded, the process was completely smooth. They wrapped all our furniture carefully and reassembled everything at the new house. Highly recommend." },
  { name: "Lisa & Tom K.", location: "Irving, TX", rating: 5, text: "We moved from Irving to Austin — a full long-distance move. OneWorld assigned us a dedicated coordinator who checked in at every stage. Worth every penny." },
  { name: "James R.", location: "McKinney, TX", rating: 5, text: "Moved my office from McKinney to downtown Dallas on a tight deadline. The team completed the job 2 hours faster than quoted. Zero downtime for our business." },
  { name: "Priya S.", location: "Austin, TX", rating: 5, text: "Last-minute move, called on a Wednesday, they were there Friday morning. Packed everything perfectly. The WhatsApp updates throughout the move were reassuring." },
  { name: "Carlos M.", location: "Arlington, TX", rating: 5, text: "Very transparent pricing — what they quoted is exactly what I paid. They moved a baby grand piano without a single issue. These guys know what they're doing." },
];

const moreTestimonials = [
  { name: "Brian W.", location: "Addison, TX", rating: 5, text: "I needed trusted movers in Addison TX fast and they showed up the next morning. Local crew that knew the area, no runaround. Couldn't ask for more on short notice." },
  { name: "Danielle H.", location: "Dallas, TX", rating: 5, text: "Booked their packing and unpacking services in Dallas and it was the best decision. They boxed up the whole kitchen, labeled everything, and unpacked at the new place. I didn't lift a finger." },
  { name: "Kevin O.", location: "Dallas, TX", rating: 5, text: "As apartment movers in Dallas TX they handled a narrow third-floor walk-up and a tiny elevator like pros. Nothing got dinged and they stayed on budget the whole way." },
  { name: "Sandra P.", location: "Dallas, TX", rating: 5, text: "We hired them as office movers in Dallas over a weekend so our business never missed a beat. Desks, servers, and files moved with zero downtime — back up and running Monday." },
  { name: "Anthony G.", location: "Frisco, TX", rating: 5, text: "One of the few moving companies in Frisco TX that actually knew our neighborhood and HOA rules. Smooth, fast, and friendly. Felt like a local company, not a faceless chain." },
  { name: "Megan F.", location: "Dallas, TX", rating: 5, text: "Their furniture movers in Dallas TX wrapped my antique dining set and a heavy sectional with so much care. I was worried about damage to expensive pieces, but everything arrived flawless." },
  { name: "Robert L.", location: "Plano, TX", rating: 5, text: "Wanted a local mover over a national chain and these moving companies in Plano TX delivered. Honest crew, fair price, and they treated my home like their own." },
  { name: "Tina C.", location: "Dallas, TX", rating: 5, text: "Needed a storage and moving company in Dallas because our closing dates didn't line up. They stored everything safely for three weeks and redelivered right on schedule." },
  { name: "Greg N.", location: "Dallas, TX", rating: 5, text: "These are the specialty item movers in Dallas you call for a piano. They moved my upright down a flight of stairs without a scratch. True specialists — terrifying job done easy." },
  { name: "Olivia B.", location: "McKinney, TX", rating: 5, text: "Finally a moving company in McKinney TX that actually covers our area. Quick to quote, on time, and careful with everything. So glad I found a mover who serves McKinney." },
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
  { name: "Dallas-Fort Worth", href: "/locations/dallas", img: "/gallery-images/one-world-van-lines-moving-truck-dallas-tx.webp", alt: "One World Van Lines moving truck in Dallas, TX" },
  { name: "Austin", href: "/locations/austin", img: "/gallery-images/one-world-van-lines-austin-tx-moving-company.jpg", alt: "One World Van Lines crew on a move in Austin, TX" },
  { name: "Houston", href: "/locations/houston", img: "/gallery-images/moving-truck-fleet-one-world-van-lines-texas.jpg", alt: "One World Van Lines truck fleet in Texas" },
];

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
          "telephone": "+1-254-435-5877",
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
          <link rel="preload" as="image" href="/hero-fleet-building.webp" fetchPriority="high" />
        </Helmet>
        <HeroBackdrop />
        {/* Navy overlay: solid on the left for the headline, lighter on the right */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1530] via-[#0B1530]/85 to-[#0B1530]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B1530] via-transparent to-[#0B1530]/40" />

        <div className="relative z-10 flex-1 flex flex-col max-w-7xl w-full mx-auto px-4 md:px-8 pt-28 md:pt-32 pb-8 md:pb-10">
          <div className="max-w-3xl animate-in fade-in slide-in-from-bottom-6 duration-700">
            <h1 className="font-display uppercase tracking-tight leading-[0.95]">
              <span className="block text-base md:text-lg font-bold tracking-[0.2em] mb-4" style={{ color: GOLD }}>
                Trusted movers in Carrollton, TX
              </span>
              <span className="block text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold text-white [text-shadow:0_2px_16px_rgba(0,0,0,0.5)]">
                Moving in DFW, Austin or Houston?
              </span>
            </h1>
            <p className="mt-5 text-lg md:text-2xl text-white/90 font-medium">
              Talk to a real mover now. Free quote in minutes.
            </p>

            {/* Primary CTA: call. Secondary: jump to the quote bar */}
            <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:items-center">
              <a
                href="tel:2544355877"
                className="inline-flex items-center justify-center gap-3 h-16 md:h-[72px] px-8 md:px-10 rounded-full text-[#0B1530] font-display font-extrabold text-2xl md:text-3xl tracking-wide shadow-[0_10px_30px_rgba(255,198,41,0.35)] hover:brightness-95 active:scale-[.98] transition"
                style={{ backgroundColor: GOLD }}
              >
                <Phone className="w-7 h-7" /> Call (254) 435-5877
              </a>
              <a
                href="#quote"
                className="inline-flex items-center justify-center gap-2 h-14 px-7 rounded-full border-2 border-white/80 text-white font-bold text-base md:text-lg hover:bg-white/10 transition"
              >
                Get a quote online <ArrowRight className="w-5 h-5" />
              </a>
            </div>

            {/* Trust badges (real facts only) */}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold">
              <a href={GOOGLE_REVIEWS_URL ?? undefined} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:underline">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" style={{ color: GOLD }} />)}
                <span className="ml-1">{GOOGLE_REVIEWS.rating?.toFixed(1)} on Google · {GOOGLE_REVIEWS.count} reviews</span>
              </a>
              <span className="inline-flex items-center gap-1.5"><Shield className="w-4 h-4" style={{ color: GOLD }} /> Licensed, Bonded &amp; Insured</span>
              <span className="inline-flex items-center gap-1.5 text-white/75">USDOT 2388619 · MC 820945</span>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-white/80">
              <span className="font-semibold" style={{ color: GOLD }}>Long-distance?</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" style={{ color: GOLD }} /> Dedicated truck</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" style={{ color: GOLD }} /> No shared loads</span>
              <span className="inline-flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4" style={{ color: GOLD }} /> Fixed delivery windows</span>
            </p>
          </div>

          {/* Flat quote bar along the bottom of the hero */}
          <div className="mt-auto pt-10 animate-in fade-in slide-in-from-bottom-6 duration-700">
            <p className="font-display uppercase font-bold tracking-wider text-lg mb-2 text-white">Or get your free quote online</p>
            <HeroQuoteBar />
          </div>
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
                  <a href="tel:2544355877" className="inline-flex items-center gap-1.5 text-sm font-bold rounded-full px-4 py-2 text-[#0B1530] hover:brightness-95" style={{ backgroundColor: GOLD }}>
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
                  {[...Array(t.rating)].map((_, j) => <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-muted-foreground text-sm leading-relaxed flex-1 mb-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-serif font-bold text-sm">{t.name[0]}</div>
                  <div>
                    <div className="font-medium text-sm">{t.name}</div>
                    <div className="text-xs text-muted-foreground">{t.location}</div>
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
            <a href="tel:2544355877"><Button size="lg" variant="outline" className="px-10 text-base"><Phone className="w-4 h-4 mr-2" /> (254) 435-5877</Button></a>
          </div>
          <p className="text-sm text-muted-foreground mt-6">Based in Carrollton, TX · Serving DFW, Greater Austin &amp; Houston · Licensed, Bonded &amp; Insured</p>
        </div>
      </section>
    </PublicLayout>
  );
}
