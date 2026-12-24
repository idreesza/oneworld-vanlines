import { Link, useLocation } from "wouter";
import { MessageCircle, Phone, ArrowRight, Clock, Facebook, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [showWhatsApp, setShowWhatsApp] = useState(false);

  // Lazy-mount the WhatsApp bubble after the browser is idle (fallback: 2s)
  // so it never competes with first paint or LCP.
  useEffect(() => {
    const show = () => setShowWhatsApp(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(show, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const t = setTimeout(show, 2000);
    return () => clearTimeout(t);
  }, []);

  // Transparent header only over the dark homepage hero; solid once scrolled
  // or on any other (light-background) page so nav stays readable.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const transparent = location === "/" && !scrolled;
  const navItemClass = transparent
    ? "px-4 py-2 rounded-full text-sm font-medium text-white border border-white/30 hover:bg-white/15 transition-colors"
    : "px-4 py-2 rounded-full text-sm font-medium text-muted-foreground border border-border hover:text-primary hover:bg-muted transition-colors";

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services" },
    { label: "Calculator", href: "/calculator" },
    { label: "Areas", href: "/areas" },
    { label: "Gallery", href: "/gallery" },
    { label: "About", href: "/about" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background text-foreground font-sans overflow-x-hidden">
      {/* Top bar — gold call bar on the homepage (design B), navy elsewhere */}
      {location === "/" ? (
        <div className="bg-[#FFC629] text-[#0B1530] py-2 px-4 md:px-8 text-xs md:text-sm font-semibold flex justify-center sm:justify-between items-center gap-4">
          <span className="hidden sm:flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> Open Mon–Sat 7am–9pm CST
          </span>
          <a href="tel:2544355877" className="flex items-center gap-1.5 font-bold hover:underline">
            <Phone className="w-3.5 h-3.5" /> Call now (254) 435-5877
          </a>
        </div>
      ) : (
      <div className="bg-primary text-primary-foreground py-2 px-4 md:px-8 text-xs font-medium flex justify-between items-center gap-4">
        <div className="hidden md:flex items-center gap-6">
          <a href="tel:2544355877" className="flex items-center gap-1.5 hover:text-secondary transition-colors">
            <Phone className="w-3 h-3" /> (254) 435-5877
          </a>
          <span className="flex items-center gap-1.5 text-primary-foreground/60">
            <Clock className="w-3 h-3" /> Mon–Sat 7am–9pm CST
          </span>
        </div>
        <div className="flex items-center gap-4 ml-auto min-w-0">
          <span className="text-primary-foreground/60 hidden sm:inline">oneworldvanlines.net · Carrollton, TX · DFW · Austin · Houston</span>
          <span className="text-primary-foreground/60 sm:hidden">Carrollton, TX</span>
        </div>
      </div>
      )}

      {/* Navigation */}
      <header className={`sticky top-0 z-50 transition-colors duration-300 ${transparent ? "bg-transparent border-b border-white/10" : "bg-background border-b border-border shadow-sm"}`}>
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between h-20">
          <Link href="/" className="flex items-center gap-3 group shrink-0">
            <div className="h-14 w-14 rounded-full overflow-hidden shadow-sm shrink-0">
              <img src="/logo-112.webp" alt="OneWorld Van Lines" width={56} height={56} className="h-full w-full object-cover scale-125 group-hover:opacity-90 transition-opacity" />
            </div>
            <div className={`hidden min-[400px]:flex flex-col leading-tight ${transparent ? "text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.6)]" : ""}`}>
              <span className="font-serif font-bold text-xl tracking-tight">One World</span>
              <span className="font-serif font-bold text-xl tracking-tight">Van Lines</span>
            </div>
          </Link>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <Link href="/" className={navItemClass}>Home</Link>
            <Link href="/calculator" className={navItemClass}>Calculator</Link>

            {/* More dropdown */}
            <div className="relative group">
              <button className={`${navItemClass} inline-flex items-center gap-1`}>
                Services & Info <svg className="w-3 h-3 transition-transform group-hover:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div className="absolute left-0 top-full pt-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="bg-white border border-border rounded-xl shadow-xl p-2 min-w-[200px]">
                  <Link href="/services" className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted/50 rounded-lg transition-colors">Services</Link>
                  <Link href="/about" className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted/50 rounded-lg transition-colors">About Us</Link>
                  <Link href="/areas" className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted/50 rounded-lg transition-colors">Areas</Link>
                  <Link href="/gallery" className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted/50 rounded-lg transition-colors">Gallery</Link>
                  <Link href="/blog" className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted/50 rounded-lg transition-colors">Blog</Link>
                  <Link href="/contact" className="block px-3 py-2 text-sm font-medium text-muted-foreground hover:text-primary hover:bg-muted/50 rounded-lg transition-colors">Contact</Link>
                </div>
              </div>
            </div>

            <a href="tel:2544355877" className={`flex items-center gap-1.5 text-sm font-medium transition-colors ${transparent ? "text-white hover:text-secondary" : "text-muted-foreground hover:text-primary"}`}>
              <Phone className="w-4 h-4" /> (254) 435-5877
            </a>
            <Button asChild className="font-semibold">
              <Link href="/calculator">Get a Quote <ArrowRight className="w-4 h-4 ml-1.5" /></Link>
            </Button>
          </div>

          {/* Mobile: call + quote CTA always visible, then hamburger */}
          <div className="lg:hidden flex items-center gap-2">
            <a
              href="tel:2544355877"
              aria-label="Call (254) 435-5877"
              className={`flex items-center justify-center h-10 w-10 rounded-full border transition-colors ${transparent ? "text-white border-white/40 hover:bg-white/15" : "text-primary border-border hover:bg-muted"}`}
            >
              <Phone className="w-4 h-4" />
            </a>
            <Button asChild size="sm" className="font-semibold h-10">
              <Link href="/calculator">Get a Quote</Link>
            </Button>
            <button className={`p-2 ${transparent ? "text-white" : "text-foreground"}`} onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Menu" aria-expanded={mobileMenuOpen} aria-controls="mobile-menu">
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div id="mobile-menu" className="lg:hidden bg-background border-t border-border px-4 py-6 space-y-1">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="block px-3 py-2.5 text-base font-medium text-foreground hover:bg-muted rounded-md" onClick={() => setMobileMenuOpen(false)}>
                {link.label}
              </Link>
            ))}
            <div className="pt-4 mt-4 border-t border-border flex flex-col gap-3">
              <a href="tel:2544355877" className="flex items-center gap-2 px-3 py-2.5 text-base font-medium text-foreground">
                <Phone className="w-5 h-5" /> (254) 435-5877
              </a>
              <Button asChild className="mx-3" onClick={() => setMobileMenuOpen(false)}>
                <Link href="/calculator">Get a Free Quote <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground pt-16 pb-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-10 mb-12">
          <div className="sm:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-14 w-14 rounded-full overflow-hidden shadow-md shrink-0">
                <img src="/logo-112.webp" alt="OneWorld Van Lines" width={56} height={56} className="h-full w-full object-cover scale-125" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-serif font-bold text-lg tracking-tight text-primary-foreground">One World</span>
                <span className="font-serif font-bold text-lg tracking-tight text-primary-foreground">Van Lines</span>
              </div>
            </div>
            <p className="text-primary-foreground/60 text-sm leading-relaxed mb-4 max-w-xs">
              Premium moving and logistics services headquartered in Carrollton, TX. Serving the DFW Metroplex, Greater Austin, and the Houston metro with licensed, insured crews.
            </p>
            <div className="text-xs text-primary-foreground/40 mb-2">
              <a href="https://oneworldvanlines.net" className="hover:text-white transition-colors">oneworldvanlines.net</a>
            </div>
            <div className="space-y-2 text-sm text-primary-foreground/70">
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 mt-0.5 shrink-0" />
                <a href="tel:2544355877" className="hover:text-white">(254) 435-5877</a>
              </div>
              <div className="flex items-start gap-2">
                <MessageCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <a href="https://wa.me/12544355877" className="hover:text-white">WhatsApp Us</a>
              </div>
              <div className="flex items-start gap-2">
                <Facebook className="w-4 h-4 mt-0.5 shrink-0" />
                <a href="https://www.facebook.com/profile.php?id=61576829608339" target="_blank" rel="noopener noreferrer" className="hover:text-white">Follow us on Facebook</a>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 shrink-0" />
                <span>Mon–Sat · 7am–9pm CST · Closed Sun</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-serif font-semibold text-base mb-4 text-secondary">Services</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              {[["Residential Moving", "/services/residential"], ["Apartment Moving", "/services/apartment"], ["Commercial Moving", "/services/commercial"], ["Long-Distance", "/services/long-distance"], ["Packing Services", "/services/packing"], ["Storage Solutions", "/services/storage"], ["Specialty Items", "/services/specialty"]].map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-semibold text-base mb-4 text-secondary">DFW Cities</h4>
            <ul className="space-y-1.5 text-sm text-primary-foreground/70">
              {[
                ["Carrollton (HQ)", "/locations/carrollton"],
                ["Dallas", "/locations/dallas"],
                ["Plano", "/locations/plano"],
                ["Frisco", "/locations/frisco"],
                ["McKinney", "/locations/mckinney"],
                ["Allen", "/locations/allen"],
                ["Richardson", "/locations/richardson"],
                ["Irving", "/locations/irving"],
                ["Arlington", "/locations/arlington"],
                ["Fort Worth", "/locations/fort-worth"],
                ["Grand Prairie", "/locations/grand-prairie"],
                ["Garland", "/locations/garland"],
                ["Mesquite", "/locations/mesquite"],
                ["Denton", "/locations/denton"],
                ["Lewisville", "/locations/lewisville"],
                ["Flower Mound", "/locations/flower-mound"],
                ["Grapevine", "/locations/grapevine"],
                ["Southlake", "/locations/southlake"],
                ["Euless", "/locations/euless"],
                ["Bedford", "/locations/bedford"],
                ["Mansfield", "/locations/mansfield"],
              ].map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-semibold text-base mb-4 text-secondary">Greater Austin</h4>
            <ul className="space-y-1.5 text-sm text-primary-foreground/70">
              {[
                ["Austin", "/locations/austin"],
                ["Round Rock", "/locations/round-rock"],
                ["Cedar Park", "/locations/cedar-park"],
                ["Pflugerville", "/locations/pflugerville"],
                ["Georgetown", "/locations/georgetown"],
                ["Kyle", "/locations/kyle"],
                ["Buda", "/locations/buda"],
                ["Leander", "/locations/leander"],
              ].map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-serif font-semibold text-base mb-4 text-secondary">Company</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              {[["About Us", "/about"], ["Service Areas", "/areas"], ["Moving Calculator", "/calculator"], ["Paperwork", "/paperwork"], ["FAQ", "/faq"], ["Blog", "/blog"], ["Moving Checklist", "/moving-checklist"], ["Contact", "/contact"], ["Payment Methods", "/payment"]].map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
            <h4 className="font-serif font-semibold text-base mt-6 mb-3 text-secondary">Legal</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/70">
              {[["Privacy Policy", "/privacy"], ["Terms & Conditions", "/terms"], ["Cookie Policy", "/legal/cookies"]].map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-primary-foreground/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-primary-foreground/40">
          <span>&copy; {new Date().getFullYear()} One World Van Lines. All rights reserved.</span>
          <span className="text-center"><a href="https://www.google.com/maps/dir/?api=1&destination=2305%20Belt%20Line%20Rd%20Ste%20120B%2C%20Carrollton%2C%20TX%2075006" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">2305 Belt Line Rd Ste 120B, Carrollton, TX 75006</a> · <a href="tel:2544355877" className="hover:text-white transition-colors">(254) 435-5877</a> · <a href="mailto:Sales@oneworldvanlines.net" className="hover:text-white transition-colors">Sales@oneworldvanlines.net</a></span>
          <span>Licensed, Bonded &amp; Insured in TX · USDOT 2388619 · MC 820945</span>
        </div>

        <div className="max-w-7xl mx-auto mt-6 flex items-center justify-center">
          <a href="https://koalas.social" target="_blank" rel="noopener"
            className="inline-flex items-center gap-2 text-xs text-primary-foreground/40 hover:text-white transition-colors"
            aria-label="Website by Koalas.Social — websites, SEO and marketing">
            <span>Website by</span>
            <img src="/koalas-social.png" alt="Koalas.Social — Websites, SEO & Marketing" width="110" height="40"
              loading="lazy" className="h-8 w-auto rounded bg-[#f5f0e8] px-2 py-1" />
          </a>
        </div>
      </footer>

      {/* WhatsApp — mounted lazily after the page is idle so it never competes
          with initial render, and fades in to avoid a layout pop. */}
      {showWhatsApp && (
        <a href="https://wa.me/12544355877" target="_blank" rel="noopener noreferrer"
          className="fixed bottom-5 right-4 md:bottom-6 md:right-6 w-12 h-12 md:w-14 md:h-14 bg-[#25D366] text-white rounded-full shadow-xl flex items-center justify-center hover:bg-[#20bd5a] hover:scale-110 transition-all z-40 group animate-in fade-in duration-300"
          aria-label="Chat on WhatsApp">
          <MessageCircle className="w-6 h-6" />
          <span className="absolute right-16 bg-foreground text-background text-xs px-3 py-1.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Chat on WhatsApp
          </span>
        </a>
      )}
    </div>
  );
}
