import { useParams, Link } from "wouter";
import PublicLayout from "@/components/layout/PublicLayout";
import SeoHead from "@/components/SeoHead";
import NotFound from "@/pages/not-found";
import { ArrowRight, CheckCircle2, MapPin, Truck, Clock, Route as RouteIcon } from "lucide-react";
import { movingRoutes } from "@/data/moving-routes";

export { routeSlugs } from "@/data/moving-routes";

const SITE = "https://oneworldvanlines.net";

export default function MovingRoute() {
  const { slug } = useParams<{ slug: string }>();
  const route = slug ? movingRoutes[slug] : undefined;
  if (!route) return <NotFound />;
  const canonical = `/routes/${slug}`;

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": `${route.from} to ${route.to} Moving`,
      "serviceType": "Long Distance Moving",
      "description": route.intro,
      "url": `${SITE}${canonical}`,
      "provider": {
        "@type": "MovingCompany",
        "name": "One World Van Lines",
        "telephone": "+1-254-435-5877",
        "url": SITE,
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "2305 Belt Line Rd Ste 120B",
          "addressLocality": "Carrollton",
          "addressRegion": "TX",
          "postalCode": "75006",
          "addressCountry": "US",
        },
      },
      "areaServed": [
        { "@type": "City", "name": `${route.from}, TX` },
        { "@type": "City", "name": `${route.to}, TX` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE}/` },
        { "@type": "ListItem", "position": 2, "name": "Long-Distance Moving", "item": `${SITE}/services/long-distance` },
        { "@type": "ListItem", "position": 3, "name": `${route.from} to ${route.to}`, "item": `${SITE}${canonical}` },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": route.faqs.map(f => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    },
  ];

  return (
    <PublicLayout>
      <SeoHead title={route.metaTitle} description={route.metaDesc} canonical={canonical} schema={schemas} />
      <div className="max-w-4xl mx-auto px-4 pt-10 md:pt-12 pb-20">
        <div className="mb-4">
          <Link href="/services/long-distance" className="text-muted-foreground text-sm hover:text-primary transition-colors">
            ← Long-Distance Moving
          </Link>
        </div>

        <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">{route.headline}</h1>
        <p className="text-xl text-muted-foreground leading-relaxed mb-8">{route.intro}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
          <div className="border border-border rounded-xl p-4 flex items-center gap-3">
            <RouteIcon className="w-5 h-5 text-primary shrink-0" />
            <div><div className="text-xs text-muted-foreground">Distance</div><div className="font-semibold">~{route.miles} miles via {route.highway}</div></div>
          </div>
          <div className="border border-border rounded-xl p-4 flex items-center gap-3">
            <Clock className="w-5 h-5 text-primary shrink-0" />
            <div><div className="text-xs text-muted-foreground">Drive time</div><div className="font-semibold">{route.driveTime}</div></div>
          </div>
          <div className="border border-border rounded-xl p-4 flex items-center gap-3">
            <Truck className="w-5 h-5 text-primary shrink-0" />
            <div><div className="text-xs text-muted-foreground">Truck</div><div className="font-semibold">Dedicated, no shared loads</div></div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-14">
          <Link href="/calculator">
            <button className="w-full sm:w-auto px-6 py-3 bg-secondary text-secondary-foreground rounded font-semibold hover:bg-secondary/90 transition-colors flex items-center justify-center gap-2">
              Get a {route.from} to {route.to} price range <ArrowRight className="w-4 h-4" />
            </button>
          </Link>
          <a href="tel:2544355877" className="px-6 py-3 border border-border rounded font-semibold hover:bg-muted transition-colors text-center">
            Call (254) 435-5877
          </a>
        </div>

        {route.sections.map(s => (
          <section key={s.heading} className="mb-12">
            <h2 className="text-2xl md:text-3xl font-serif font-bold mb-4">{s.heading}</h2>
            {s.paragraphs.map((p, i) => <p key={i} className="text-foreground/90 leading-relaxed mb-4">{p}</p>)}
          </section>
        ))}

        <section className="mb-12">
          <h2 className="text-2xl md:text-3xl font-serif font-bold mb-4">Tips for Your {route.from} to {route.to} Move</h2>
          <ul className="space-y-3">
            {route.tips.map(t => (
              <li key={t} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-12">
          <h2 className="text-2xl font-serif font-bold mb-4">Where We Deliver Around {route.to}</h2>
          <div className="flex flex-wrap gap-2">
            {route.destinationAreas.map(a =>
              a.slug ? (
                <Link key={a.name} href={`/locations/${a.slug}`} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border text-sm hover:border-primary/40 hover:text-primary transition-colors">
                  <MapPin className="w-3.5 h-3.5" /> Movers in {a.name}
                </Link>
              ) : (
                <span key={a.name} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-border text-sm text-muted-foreground">
                  <MapPin className="w-3.5 h-3.5" /> {a.name}
                </span>
              ),
            )}
          </div>
          {route.fromSlug && (
            <p className="text-sm text-muted-foreground mt-4">
              Moving locally first? See our <Link href={`/locations/${route.fromSlug}`} className="text-primary hover:underline">{route.from} movers</Link> page.
            </p>
          )}
        </section>

        <section className="mb-12">
          <h2 className="text-2xl md:text-3xl font-serif font-bold mb-6">Common Questions</h2>
          <div className="space-y-6">
            {route.faqs.map(f => (
              <div key={f.q}>
                <h3 className="font-semibold mb-2">{f.q}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mb-16">
          <h2 className="text-2xl font-serif font-bold mb-4">Planning Guides</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {route.guides.map(g => (
              <Link key={g.slug} href={`/blog/${g.slug}`} className="flex items-start gap-3 border border-border rounded-xl p-4 hover:border-primary/40 hover:bg-muted/40 transition-colors group">
                <ArrowRight className="w-4 h-4 mt-0.5 text-muted-foreground group-hover:text-primary shrink-0" />
                <span className="font-medium text-sm group-hover:text-primary">{g.title}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="bg-primary text-primary-foreground rounded-xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-serif font-bold mb-2">Ready to plan your {route.to} move?</h2>
            <p className="text-primary-foreground/70">Price range in 2 minutes, written estimate before you book.</p>
          </div>
          <div className="flex gap-4">
            <Link href="/calculator">
              <button className="px-6 py-3 bg-secondary text-secondary-foreground rounded font-semibold hover:bg-secondary/90 transition-colors flex items-center gap-2">
                Get a Quote <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
            <a href="tel:2544355877" className="px-6 py-3 border border-primary-foreground/30 rounded font-semibold hover:bg-primary-foreground/10 transition-colors">
              Call Us
            </a>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
