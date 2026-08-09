import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link } from "wouter";
import { MapPin, Phone, ArrowRight, ArrowLeft, CheckCircle2, Loader2, Pencil } from "lucide-react";
import { useCreateEstimate, useCreateLead } from "@workspace/api-client-react";
import { estimateDistance } from "@/lib/distance";
import { trackEvent } from "@/lib/analytics";
import {
  BEDROOM_DATA, BOX_CUFT, bandForMiles, defaultCrewForBedrooms,
  calcHourly, calcLongDist,
} from "@/lib/quote-engine";
import MoveDatePicker from "@/components/ui/MoveDatePicker";

// ─── Schemas ──────────────────────────────────────────────────────────────────
const routeSchema = z.object({
  moveFromAddress: z.string().min(3, "Enter city or zip"),
  moveToAddress: z.string().min(3, "Enter city or zip"),
  phone: z.string().min(10, "Enter a valid phone number"),
});

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const RANGE_RE = /^\d{4}-\d{2}-\d{2} to \d{4}-\d{2}-\d{2}$/;

const contactSchema = z.object({
  name: z.string().min(2, "Name required"),
  email: z.string().email("Valid email required"),
  moveDate: z.string().min(1, "Date required").refine(
    v => DATE_RE.test(v) || RANGE_RE.test(v),
    "Pick a date (or finish selecting your range)"
  ),
  moveFromZip: z.string().min(5, "Zip required"),
  moveToZip: z.string().min(5, "Zip required"),
});

type RouteValues = z.infer<typeof routeSchema>;
type ContactValues = z.infer<typeof contactSchema>;

const TOTAL_STEPS = 4;

function extractZip(s: string): string {
  return s.match(/\b(\d{5})\b/)?.[1] ?? "";
}

// ─── Light-theme styling (white bar on photo background) ────────────────────
const segLabelCls = "block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-0.5";
const segInputCls = "w-full bg-transparent text-foreground placeholder:text-muted-foreground/60 text-sm md:text-base font-medium focus:outline-none";
const boxLabelCls = "block text-sm font-medium text-foreground mb-1.5";
const boxInputCls = "w-full h-11 rounded-lg border border-input bg-white px-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/40";
const backBtnCls = "inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors";
const goldBtnCls = "inline-flex items-center justify-center gap-2 rounded-full bg-secondary text-secondary-foreground font-semibold shadow-lg hover:bg-secondary/90 active:scale-[.98] transition disabled:opacity-60 disabled:pointer-events-none";

function Progress({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-2 mb-4" aria-label={`Step ${step} of ${TOTAL_STEPS}`}>
      {Array.from({ length: TOTAL_STEPS }, (_, i) => (
        <span
          key={i}
          className={`h-1.5 rounded-full transition-all ${i < step ? "bg-secondary flex-[2]" : "bg-muted flex-1"}`}
        />
      ))}
      <span className="text-xs text-muted-foreground font-medium whitespace-nowrap ml-1">Step {step} of {TOTAL_STEPS}</span>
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
  const [flexibleDates, setFlexibleDates] = useState(false);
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
        isFlexibleDates: flexibleDates,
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
            flexibleDates,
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
  const routeErr = routeForm.formState.errors;

  // ─── Summary bar shown above the expanded box (steps 2-4 + result) ───
  const summaryBar = route && (
    <div className="bg-white rounded-2xl lg:rounded-full shadow-2xl px-5 py-3 flex flex-wrap items-center gap-x-6 gap-y-1 border border-black/5">
      <span className="inline-flex items-center gap-2 text-sm font-medium text-foreground min-w-0">
        <MapPin className="w-4 h-4 text-secondary shrink-0" />
        <span className="truncate">{route.moveFromAddress}</span>
        <ArrowRight className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <span className="truncate">{route.moveToAddress}</span>
      </span>
      <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
        <Phone className="w-3.5 h-3.5" /> {route.phone}
      </span>
      {distanceInfo && (
        <span className="text-xs font-semibold text-secondary-foreground bg-secondary/90 rounded-full px-2.5 py-0.5">
          ~{distanceInfo.miles.toLocaleString()} mi
        </span>
      )}
      {!result && (
        <button type="button" onClick={() => setStep(1)} className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
          <Pencil className="w-3 h-3" /> Edit
        </button>
      )}
    </div>
  );

  // ─── RESULT ───
  if (result) {
    return (
      <div className="w-full max-w-5xl space-y-3">
        {summaryBar}
        <div className="w-full bg-white rounded-2xl p-6 md:p-8 shadow-2xl border border-black/5 text-center">
          <CheckCircle2 className="w-10 h-10 text-secondary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground mb-1">Thanks {result.name.split(" ")[0]} — your estimated price range:</p>
          <p className="text-4xl font-serif font-bold text-primary mb-1">
            {result.noMax ? `${fmt(result.low)}+` : `${fmt(result.low)} – ${fmt(result.high)}`}
          </p>
          <p className="text-xs text-muted-foreground mb-4 capitalize">
            {result.zone.replace("_", " ")} move
            {result.hoursLo ? ` · est. ${result.hoursLo}–${result.hoursHi} hours` : ""}
            {" "}· A coordinator will call you within 1 hour (Mon–Sat, 7am–9pm CST)
          </p>
          <div className="space-y-2.5">
            <a href="tel:2544355877" className={`${goldBtnCls} w-full h-14 text-base`}>
              <Phone className="w-4 h-4" /> Call Now to Book — (254) 435-5877
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <a href="https://wa.me/12544355877" className="inline-flex items-center justify-center h-11 rounded-full border border-input text-foreground text-sm font-semibold hover:bg-muted transition-colors">
                WhatsApp Us
              </a>
              <Link href="/calculator" className="inline-flex items-center justify-center h-11 rounded-full border border-input text-foreground text-sm font-semibold hover:bg-muted transition-colors">
                Detailed Estimate
              </Link>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground mt-3">Non-binding estimate based on average volumes — your coordinator confirms the exact price.</p>
        </div>
      </div>
    );
  }

  // ─── STEP 1 — wide horizontal bar ───
  if (step === 1) {
    return (
      <form onSubmit={routeForm.handleSubmit(submitRoute)} className="w-full max-w-5xl">
        <div className="bg-white rounded-2xl lg:rounded-full shadow-2xl border border-black/5 p-2 flex flex-col lg:flex-row lg:items-center">
          <div className="flex-1 px-4 py-2.5 border-b lg:border-b-0 lg:border-r border-border/70">
            <label className={segLabelCls} htmlFor="hero-from">Moving out address</label>
            <input id="hero-from" className={segInputCls} placeholder="City or zip code…" {...routeForm.register("moveFromAddress")} />
          </div>
          <div className="flex-1 px-4 py-2.5 border-b lg:border-b-0 lg:border-r border-border/70">
            <label className={segLabelCls} htmlFor="hero-to">Moving in address</label>
            <input id="hero-to" className={segInputCls} placeholder="Destination city or zip…" {...routeForm.register("moveToAddress")} />
          </div>
          <div className="flex-1 px-4 py-2.5">
            <label className={segLabelCls} htmlFor="hero-phone">Phone number</label>
            <input id="hero-phone" className={segInputCls} placeholder="(214) 555-0100" type="tel" {...routeForm.register("phone")} />
          </div>
          <div className="p-2 lg:pl-0 shrink-0">
            <button type="submit" className={`${goldBtnCls} w-full lg:w-auto h-12 px-7 text-sm md:text-base whitespace-nowrap`} aria-label="Start your quote">
              GET YOUR QUOTE <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="mt-2 min-h-[1.5rem] flex flex-wrap items-center gap-x-4 gap-y-1 px-2">
          {routeErr.moveFromAddress && <p className="text-xs font-medium text-red-300 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">From: {routeErr.moveFromAddress.message}</p>}
          {routeErr.moveToAddress && <p className="text-xs font-medium text-red-300 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">To: {routeErr.moveToAddress.message}</p>}
          {routeErr.phone && <p className="text-xs font-medium text-red-300 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">{routeErr.phone.message}</p>}
          {distanceInfo && !routeErr.moveFromAddress && !routeErr.moveToAddress && (
            <p className="text-xs font-bold text-white bg-secondary/90 rounded-full px-3 py-1">
              Estimated distance: ~{distanceInfo.miles.toLocaleString()} miles ({distanceInfo.category.replace("_", " ")})
            </p>
          )}
          <p className="text-xs text-white/85 [text-shadow:0_1px_4px_rgba(0,0,0,0.6)]">
            No obligation · Takes under a minute · Or call{" "}
            <a href="tel:2544355877" className="text-secondary font-semibold hover:underline">(254) 435-5877</a>
          </p>
        </div>
      </form>
    );
  }

  // ─── STEPS 2-4 — box expanding below the bar ───
  return (
    <div className="w-full max-w-5xl space-y-3">
      {summaryBar}
      <div className="w-full bg-white rounded-2xl p-5 md:p-6 shadow-2xl border border-black/5 animate-in fade-in slide-in-from-top-2 duration-300">
        <Progress step={step} />

        {/* STEP 2: move size */}
        {step === 2 && (
          <div className="space-y-3">
            <p className="text-foreground font-semibold">How big is your move?</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 md:gap-3">
              {BEDROOM_DATA.map(d => (
                <button
                  key={d.bedrooms}
                  type="button"
                  onClick={() => { setBedrooms(d.bedrooms); setStep(3); }}
                  className={`aspect-square w-full rounded-xl border flex flex-col items-center justify-center text-center gap-1 px-1 transition-colors ${bedrooms === d.bedrooms ? "border-secondary bg-secondary/10" : "border-border bg-muted/40 hover:bg-muted"}`}
                >
                  <span className="block text-xl md:text-2xl leading-none">{d.emoji}</span>
                  <span className="block text-xs md:text-sm font-semibold text-foreground leading-tight">{d.label}</span>
                  <span className="block text-[10px] md:text-[11px] text-muted-foreground leading-tight">~{d.avgCuft.toLocaleString()} cu ft</span>
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setStep(1)} className={backBtnCls}><ArrowLeft className="w-3.5 h-3.5" /> Back</button>
          </div>
        )}

        {/* STEP 3: extras */}
        {step === 3 && (
          <div className="space-y-3">
            <p className="text-foreground font-semibold">Any extra services?</p>
            <div className="space-y-2">
              <label className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${hasPacking ? "border-secondary bg-secondary/10" : "border-border bg-muted/40 hover:bg-muted"}`}>
                <input type="checkbox" checked={hasPacking} onChange={e => setHasPacking(e.target.checked)} className="accent-[hsl(var(--secondary))] w-4 h-4" />
                <span className="text-sm text-foreground"><span className="font-semibold">Full packing</span> — we box everything with premium materials</span>
              </label>
              <label className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${hasUnpacking ? "border-secondary bg-secondary/10" : "border-border bg-muted/40 hover:bg-muted"}`}>
                <input type="checkbox" checked={hasUnpacking} onChange={e => setHasUnpacking(e.target.checked)} className="accent-[hsl(var(--secondary))] w-4 h-4" />
                <span className="text-sm text-foreground"><span className="font-semibold">Unpacking</span> — boxes emptied and debris removed</span>
              </label>
              <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
                <span className="text-sm text-foreground font-semibold">Flights of stairs</span>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Fewer flights" onClick={() => setStairsFlights(v => Math.max(0, v - 1))} className="w-8 h-8 rounded-full border border-input text-foreground font-bold hover:bg-muted">−</button>
                  <span className="text-foreground font-semibold w-4 text-center">{stairsFlights}</span>
                  <button type="button" aria-label="More flights" onClick={() => setStairsFlights(v => Math.min(6, v + 1))} className="w-8 h-8 rounded-full border border-input text-foreground font-bold hover:bg-muted">+</button>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-1">
              <button type="button" onClick={() => setStep(2)} className={backBtnCls}><ArrowLeft className="w-3.5 h-3.5" /> Back</button>
              <button type="button" onClick={() => setStep(4)} className={`${goldBtnCls} h-11 px-6 text-sm`}>
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: contact + date */}
        {step === 4 && (
          <form onSubmit={contactForm.handleSubmit(submitContact)} className="space-y-3">
            <p className="text-foreground font-semibold">Almost done — where do we send your quote?</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className={boxLabelCls}>Full name <span className="text-secondary">*</span></label>
                <input className={boxInputCls} placeholder="Your name" {...contactForm.register("name")} />
                {contactForm.formState.errors.name && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.name.message}</p>}
              </div>
              <div>
                <label className={boxLabelCls}>Email <span className="text-secondary">*</span></label>
                <input className={boxInputCls} placeholder="you@email.com" type="email" {...contactForm.register("email")} />
                {contactForm.formState.errors.email && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.email.message}</p>}
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-3">
              <div>
                <label className={boxLabelCls}>Move date <span className="text-secondary">*</span></label>
                <MoveDatePicker
                  label={null}
                  mode={flexibleDates ? "range" : "specific"}
                  triggerClassName="h-11 rounded-lg"
                  value={contactForm.watch("moveDate")}
                  onChange={v => contactForm.setValue("moveDate", v, { shouldValidate: contactForm.formState.isSubmitted })}
                />
                {contactForm.formState.errors.moveDate && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.moveDate.message}</p>}
                <label className="mt-2 flex items-start gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={flexibleDates}
                    onChange={e => {
                      setFlexibleDates(e.target.checked);
                      contactForm.setValue("moveDate", "", { shouldValidate: false });
                    }}
                    className="accent-[hsl(var(--secondary))] w-4 h-4 mt-0.5 shrink-0"
                  />
                  <span className="text-xs text-muted-foreground leading-snug">I have a flexible date range instead of an exact date</span>
                </label>
              </div>
              <div>
                <label className={boxLabelCls}>From zip <span className="text-secondary">*</span></label>
                <input className={boxInputCls} placeholder="e.g. 75006" inputMode="numeric" {...contactForm.register("moveFromZip")} />
                {contactForm.formState.errors.moveFromZip && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.moveFromZip.message}</p>}
              </div>
              <div>
                <label className={boxLabelCls}>To zip <span className="text-secondary">*</span></label>
                <input className={boxInputCls} placeholder="e.g. 78701" inputMode="numeric" {...contactForm.register("moveToZip")} />
                {contactForm.formState.errors.moveToZip && <p className="text-xs text-red-500 mt-1">{contactForm.formState.errors.moveToZip.message}</p>}
              </div>
            </div>
            {submitError && (
              <p className="text-xs text-red-500">Something went wrong — please try again, or call <a href="tel:2544355877" className="underline">(254) 435-5877</a>.</p>
            )}
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setStep(3)} className={backBtnCls}><ArrowLeft className="w-3.5 h-3.5" /> Back</button>
              <button type="submit" disabled={isPending} className={`${goldBtnCls} flex-1 h-12 text-sm md:text-base`}>
                {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <>SEE MY PRICE <ArrowRight className="w-4 h-4" /></>}
              </button>
            </div>
            <p className="text-xs text-muted-foreground text-center">No obligation · We respond within 1 hour</p>
          </form>
        )}
      </div>
    </div>
  );
}
