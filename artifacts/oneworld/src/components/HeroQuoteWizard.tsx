import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link } from "wouter";
import { MapPin, Phone, ArrowRight, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useCreateEstimate, useCreateLead } from "@workspace/api-client-react";
import { estimateDistance } from "@/lib/distance";
import { trackEvent } from "@/lib/analytics";
import {
  BEDROOM_DATA, BOX_CUFT, bandForMiles, defaultCrewForBedrooms,
  calcHourly, calcLongDist,
} from "@/lib/quote-engine";

// ─── Schemas ──────────────────────────────────────────────────────────────────
const routeSchema = z.object({
  moveFromAddress: z.string().min(3, "Enter city or zip"),
  moveToAddress: z.string().min(3, "Enter city or zip"),
  phone: z.string().min(10, "Enter a valid phone number"),
});

const contactSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Valid email required"),
  moveDate: z.string().min(1, "Date required"),
  moveFromZip: z.string().min(5, "Zip required"),
  moveToZip: z.string().min(5, "Zip required"),
});

type RouteValues = z.infer<typeof routeSchema>;
type ContactValues = z.infer<typeof contactSchema>;

const TOTAL_STEPS = 4;

function extractZip(s: string): string {
  return s.match(/\b(\d{5})\b/)?.[1] ?? "";
}

const inputCls = "pl-9 h-12 bg-white/20 border-white/30 text-white placeholder:text-white/60 focus:border-white focus:bg-white/25";
const labelCls = "block text-sm font-medium text-white mb-1.5";
const backBtnCls = "inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white transition-colors";
const primaryBtnCls = "w-full inline-flex items-center justify-center gap-2 h-14 rounded-full bg-primary text-primary-foreground font-semibold text-base shadow-lg hover:bg-primary/90 active:scale-[.98] transition disabled:opacity-60 disabled:pointer-events-none";

function Progress({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-2 mb-4" aria-label={`Step ${step} of ${TOTAL_STEPS}`}>
      {Array.from({ length: TOTAL_STEPS }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all ${i < step ? "bg-secondary flex-[2]" : "bg-white/30 flex-1"}`}
        />
      ))}
      <span className="text-xs text-white/80 font-medium whitespace-nowrap ml-1">Step {step} of {TOTAL_STEPS}</span>
    </div>
  );
}

export default function HeroQuoteWizard() {
  const [step, setStep] = useState(1);

  // Collected answers
  const [route, setRoute] = useState<RouteValues | null>(null);
  const [bedrooms, setBedrooms] = useState<number | null>(null);
  const [hasPacking, setHasPacking] = useState(false);
  const [hasUnpacking, setHasUnpacking] = useState(false);
  const [stairsFlights, setStairsFlights] = useState(0);
  const [result, setResult] = useState<{ low: number; high: number; noMax: boolean; zone: string; hoursLo?: number; hoursHi?: number; name: string } | null>(null);

  const createEstimate = useCreateEstimate();
  const createLead = useCreateLead();
  const isPending = createEstimate.isPending || createLead.isPending;
  const [submitError, setSubmitError] = useState(false);

  // ── Step 1 form (route + phone) ──
  const routeForm = useForm<RouteValues>({
    resolver: zodResolver(routeSchema),
    defaultValues: { moveFromAddress: "", moveToAddress: "", phone: "" },
  });
  const fromVal = routeForm.watch("moveFromAddress");
  const toVal = routeForm.watch("moveToAddress");
  const distanceInfo = fromVal?.length >= 3 && toVal?.length >= 3 ? estimateDistance(fromVal, toVal) : null;

  // ── Step 4 form (contact) ──
  const contactForm = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", moveDate: "", moveFromZip: "", moveToZip: "" },
  });

  function submitRoute(values: RouteValues) {
    setRoute(values);
    trackEvent("form_submit", { form_id: "hero_quote", form_destination: "inline_calculator" });
    contactForm.setValue("moveFromZip", extractZip(values.moveFromAddress));
    contactForm.setValue("moveToZip", extractZip(values.moveToAddress));
    setStep(2);
  }

  function computeQuote() {
    const br = bedrooms ?? 2;
    const brData = BEDROOM_DATA.find(b => b.bedrooms === br) ?? BEDROOM_DATA[2];
    const dist = route ? estimateDistance(route.moveFromAddress, route.moveToAddress) : null;
    const zone = dist?.category ?? "local";
    if (zone === "long_distance") {
      const band = bandForMiles(dist?.miles ?? 400);
      const calc = calcLongDist(brData.avgCuft + brData.avgBoxes * BOX_CUFT, band, hasPacking, hasUnpacking, stairsFlights);
      return { calc, zone, hourly: false as const, brData };
    }
    const crew = defaultCrewForBedrooms(br);
    const calc = calcHourly(br, crew.rate, crew.minCharge, hasPacking, hasUnpacking, stairsFlights);
    return { calc, zone, hourly: true as const, brData };
  }

  function submitContact(values: ContactValues) {
    if (!route || bedrooms === null) return;
    setSubmitError(false);
    const { calc, zone, hourly, brData } = computeQuote();
    createEstimate.mutate({
      data: {
        bedroomCount: bedrooms,
        boxCount: brData.avgBoxes,
        hasPackingService: hasPacking,
        hasStairs: stairsFlights > 0,
        distanceZone: zone as "local" | "mid_range" | "long_distance",
        isFlexibleDates: false,
        inventoryItems: [],
        specialItems: [],
        customerName: values.name,
        customerEmail: values.email,
        customerPhone: route.phone,
      }
    }, {
      onSuccess: () => {
        createLead.mutate({
          data: {
            fullName: values.name,
            phone: route.phone,
            email: values.email,
            moveFromZip: values.moveFromZip,
            moveToZip: values.moveToZip,
            moveDate: values.moveDate,
            bedroomCount: bedrooms,
            moveType: "residential",
            source: "calculator",
            estimatedCubicFeet: calc.totalCuft,
            priceLow: calc.totalLow,
            priceHigh: calc.totalHigh,
          }
        }, {
          onSuccess: () => {
            trackEvent("generate_lead", {
              form_id: "calculator_quick",
              lead_source: "hero_inline",
              distance_zone: zone,
            });
          },
          onError: () => { },
        });
        setResult({
          low: calc.totalLow,
          high: calc.totalHigh,
          noMax: calc.noMax,
          zone,
          ...(hourly ? { hoursLo: (calc as ReturnType<typeof calcHourly>).hoursLo, hoursHi: (calc as ReturnType<typeof calcHourly>).hoursHi } : {}),
          name: values.name,
        });
      },
      onError: () => setSubmitError(true),
    });
  }

  const fmt = (n: number) => `$${n.toLocaleString()}`;

  // ─── RESULT ───
  if (result) {
    return (
      <div className="rounded-2xl p-5 md:p-6 shadow-2xl border border-white/25">
        <div className="text-center">
          <CheckCircle2 className="w-10 h-10 text-secondary mx-auto mb-2" />
          <p className="text-sm text-white/80 mb-1">Thanks {result.name.split(" ")[0]} — your estimated price range:</p>
          <p className="text-4xl font-serif font-bold text-white mb-1">
            {result.noMax ? `${fmt(result.low)}+` : `${fmt(result.low)} – ${fmt(result.high)}`}
          </p>
          <p className="text-xs text-white/70 mb-4 capitalize">
            {result.zone.replace("_", " ")} move
            {result.hoursLo ? ` · est. ${result.hoursLo}–${result.hoursHi} hours` : ""}
            {" "}· A coordinator will call you within 1 hour (Mon–Sat, 7am–9pm CST)
          </p>
          <div className="space-y-2.5">
            <a href="tel:2544355877" className={primaryBtnCls}>
              <Phone className="w-4 h-4" /> Call Now to Book — (254) 435-5877
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <a href="https://wa.me/12544355877" className="inline-flex items-center justify-center h-11 rounded-full border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors">
                WhatsApp Us
              </a>
              <Link href="/calculator" className="inline-flex items-center justify-center h-11 rounded-full border border-white/40 text-white text-sm font-semibold hover:bg-white/10 transition-colors">
                Detailed Estimate
              </Link>
            </div>
          </div>
          <p className="text-[11px] text-white/60 mt-3">Non-binding estimate based on average volumes — your coordinator confirms the exact price.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl p-5 md:p-6 shadow-2xl border border-white/25">
      <Progress step={step} />

      {/* ─── STEP 1: route + phone ─── */}
      {step === 1 && (
        <form onSubmit={routeForm.handleSubmit(submitRoute)} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Moving out address <span className="text-secondary">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70 pointer-events-none" />
                <Input className={inputCls} placeholder="City or zip code" {...routeForm.register("moveFromAddress")} />
              </div>
              {routeForm.formState.errors.moveFromAddress && <p className="text-xs text-red-500 mt-1">{routeForm.formState.errors.moveFromAddress.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Moving in address <span className="text-secondary">*</span></label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70 pointer-events-none" />
                <Input className={inputCls} placeholder="City or zip code" {...routeForm.register("moveToAddress")} />
              </div>
              {routeForm.formState.errors.moveToAddress && <p className="text-xs text-red-500 mt-1">{routeForm.formState.errors.moveToAddress.message}</p>}
            </div>
          </div>
          <div>
            <label className={labelCls}>Your phone number <span className="text-secondary">*</span></label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70 pointer-events-none" />
              <Input className={inputCls} placeholder="(214) 555-0100" type="tel" {...routeForm.register("phone")} />
            </div>
            {routeForm.formState.errors.phone && <p className="text-xs text-red-500 mt-1">{routeForm.formState.errors.phone.message}</p>}
          </div>

          <div className="min-h-[2.5rem]">
            {distanceInfo && (
              <div className="bg-amber-500 border-2 border-amber-400 rounded-lg px-4 py-2 text-center">
                <p className="text-sm font-bold text-white">
                  Estimated distance: ~{distanceInfo.miles.toLocaleString()} miles
                  <span className="text-xs font-medium text-white ml-2 capitalize">({distanceInfo.category.replace("_", " ")})</span>
                </p>
              </div>
            )}
          </div>

          <button type="submit" className={primaryBtnCls} aria-label="Start your quote">
            GET YOUR QUOTE <ArrowRight className="w-4 h-4" />
          </button>
          <p className="text-xs text-white/80 text-center pt-1">
            No obligation · Takes under a minute · Or call{" "}
            <a href="tel:2544355877" className="text-secondary font-medium hover:underline">(254) 435-5877</a>
          </p>
        </form>
      )}

      {/* ─── STEP 2: move size ─── */}
      {step === 2 && (
        <div className="space-y-3">
          <p className="text-white font-semibold">How big is your move?</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {BEDROOM_DATA.map(d => (
              <button
                key={d.bedrooms}
                type="button"
                onClick={() => { setBedrooms(d.bedrooms); setStep(3); }}
                className={`rounded-xl border px-3 py-3 text-left transition-colors ${bedrooms === d.bedrooms ? "border-secondary bg-white/25" : "border-white/30 bg-white/10 hover:bg-white/20"}`}
              >
                <span className="block text-lg leading-none mb-1">{d.emoji}</span>
                <span className="block text-sm font-semibold text-white">{d.label}</span>
                <span className="block text-[11px] text-white/70">~{d.avgCuft.toLocaleString()} cu ft</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setStep(1)} className={backBtnCls}><ArrowLeft className="w-3.5 h-3.5" /> Back</button>
        </div>
      )}

      {/* ─── STEP 3: extras ─── */}
      {step === 3 && (
        <div className="space-y-3">
          <p className="text-white font-semibold">Any extra services?</p>
          <div className="space-y-2">
            <label className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${hasPacking ? "border-secondary bg-white/25" : "border-white/30 bg-white/10 hover:bg-white/20"}`}>
              <input type="checkbox" checked={hasPacking} onChange={e => setHasPacking(e.target.checked)} className="accent-[hsl(var(--secondary))] w-4 h-4" />
              <span className="text-sm text-white"><span className="font-semibold">Full packing</span> — we box everything with premium materials</span>
            </label>
            <label className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${hasUnpacking ? "border-secondary bg-white/25" : "border-white/30 bg-white/10 hover:bg-white/20"}`}>
              <input type="checkbox" checked={hasUnpacking} onChange={e => setHasUnpacking(e.target.checked)} className="accent-[hsl(var(--secondary))] w-4 h-4" />
              <span className="text-sm text-white"><span className="font-semibold">Unpacking</span> — boxes emptied and debris removed</span>
            </label>
            <div className="flex items-center justify-between rounded-xl border border-white/30 bg-white/10 px-4 py-3">
              <span className="text-sm text-white font-semibold">Flights of stairs</span>
              <div className="flex items-center gap-3">
                <button type="button" aria-label="Fewer flights" onClick={() => setStairsFlights(v => Math.max(0, v - 1))} className="w-8 h-8 rounded-full border border-white/40 text-white font-bold hover:bg-white/10">−</button>
                <span className="text-white font-semibold w-4 text-center">{stairsFlights}</span>
                <button type="button" aria-label="More flights" onClick={() => setStairsFlights(v => Math.min(6, v + 1))} className="w-8 h-8 rounded-full border border-white/40 text-white font-bold hover:bg-white/10">+</button>
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between pt-1">
            <button type="button" onClick={() => setStep(2)} className={backBtnCls}><ArrowLeft className="w-3.5 h-3.5" /> Back</button>
            <button type="button" onClick={() => setStep(4)} className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-primary text-primary-foreground font-semibold text-sm shadow-lg hover:bg-primary/90 transition">
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ─── STEP 4: contact + date ─── */}
      {step === 4 && (
        <form onSubmit={contactForm.handleSubmit(submitContact)} className="space-y-3">
          <p className="text-white font-semibold">Almost done — where do we send your quote?</p>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Full name <span className="text-secondary">*</span></label>
              <Input className={inputCls.replace("pl-9 ", "")} placeholder="Your name" {...contactForm.register("name")} />
              {contactForm.formState.errors.name && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.name.message}</p>}
            </div>
            <div>
              <label className={labelCls}>Email <span className="text-secondary">*</span></label>
              <Input className={inputCls.replace("pl-9 ", "")} placeholder="you@email.com" type="email" {...contactForm.register("email")} />
              {contactForm.formState.errors.email && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.email.message}</p>}
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Move date <span className="text-secondary">*</span></label>
              <Input className={inputCls.replace("pl-9 ", "") + " [color-scheme:dark]"} type="date" {...contactForm.register("moveDate")} />
              {contactForm.formState.errors.moveDate && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.moveDate.message}</p>}
            </div>
            <div>
              <label className={labelCls}>From zip <span className="text-secondary">*</span></label>
              <Input className={inputCls.replace("pl-9 ", "")} placeholder="e.g. 75006" inputMode="numeric" {...contactForm.register("moveFromZip")} />
              {contactForm.formState.errors.moveFromZip && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.moveFromZip.message}</p>}
            </div>
            <div>
              <label className={labelCls}>To zip <span className="text-secondary">*</span></label>
              <Input className={inputCls.replace("pl-9 ", "")} placeholder="e.g. 78701" inputMode="numeric" {...contactForm.register("moveToZip")} />
              {contactForm.formState.errors.moveToZip && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.moveToZip.message}</p>}
            </div>
          </div>
          {submitError && (
            <p className="text-xs text-red-400">Something went wrong — please try again, or call <a href="tel:2544355877" className="underline">(254) 435-5877</a>.</p>
          )}
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setStep(3)} className={backBtnCls}><ArrowLeft className="w-3.5 h-3.5" /> Back</button>
            <button type="submit" disabled={isPending} className={primaryBtnCls}>
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <>SEE MY PRICE <ArrowRight className="w-4 h-4" /></>}
            </button>
          </div>
          <p className="text-xs text-white/80 text-center">No obligation · We respond within 1 hour</p>
        </form>
      )}
    </div>
  );
}
