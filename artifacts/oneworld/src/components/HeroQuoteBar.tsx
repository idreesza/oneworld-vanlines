import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowRight, CheckCircle2, Loader2, Phone } from "lucide-react";
import { useSendForm } from "@/lib/send-form";
import { useHoneypot } from "@/components/Honeypot";
import { estimateDistance } from "@/lib/distance";
import { trackEvent } from "@/lib/analytics";
import {
  BEDROOM_DATA, BOX_CUFT, bandForMiles, defaultCrewForBedrooms,
  calcHourly, calcLongDist, midRangeBandForMiles, midRangeDrive,
} from "@/lib/quote-engine";

// Flat, single-row quote bar along the bottom of the homepage hero.
// Every field is visible at once (no expanding steps): from ZIP, to ZIP,
// bedrooms, phone and email. Submits to the same /api/send endpoint as the
// other quote forms and then shows a non-binding price range.

const schema = z.object({
  fromZip: z.string().regex(/^\d{5}$/, "5-digit ZIP"),
  toZip: z.string().regex(/^\d{5}$/, "5-digit ZIP"),
  bedrooms: z.string().min(1, "Pick a size"),
  phone: z.string().refine(v => v.replace(/\D/g, "").length >= 10, "Valid phone"),
  email: z.string().email("Valid email"),
});
type Values = z.infer<typeof schema>;

export const GOLD = "#FFC629";

const labelCls = "block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-0.5";
const inputCls = "w-full bg-transparent text-slate-900 placeholder:text-slate-400 text-sm md:text-base font-semibold focus:outline-none";

function estimate(fromZip: string, toZip: string, br: number) {
  const brData = BEDROOM_DATA.find(b => b.bedrooms === br) ?? BEDROOM_DATA[2];
  const dist = estimateDistance(fromZip, toZip);
  const zone = dist?.category ?? "local";
  if (zone === "long_distance") {
    const calc = calcLongDist(brData.avgCuft + brData.avgBoxes * BOX_CUFT, bandForMiles(dist?.miles ?? 400), false, false, 0);
    return { calc, zone, brData };
  }
  const crew = defaultCrewForBedrooms(br);
  const drive: [number, number] = zone === "mid_range"
    ? midRangeDrive(midRangeBandForMiles(dist?.miles ?? 150).id, dist?.miles)
    : [0, 0];
  const calc = calcHourly(br, crew.rate, crew.minCharge, false, false, 0, drive);
  return { calc, zone, brData };
}

export default function HeroQuoteBar() {
  const sendForm = useSendForm();
  const honeypot = useHoneypot();
  const [submitError, setSubmitError] = useState(false);
  const [result, setResult] = useState<{ low: number; high: number; noMax: boolean } | null>(null);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { fromZip: "", toZip: "", bedrooms: "", phone: "", email: "" },
  });
  const errors = form.formState.errors;

  function onSubmit(v: Values) {
    setSubmitError(false);
    const br = Number(v.bedrooms);
    const { calc, zone, brData } = estimate(v.fromZip, v.toZip, br);
    trackEvent("form_submit", { form_id: "hero_quote_bar", form_destination: "api_send" });
    sendForm.mutate({
      formType: "hero_quote",
      formLabel: "Homepage quote bar",
      // The bar does not ask for a name; the endpoint requires one.
      name: "Website visitor (no name given)",
      email: v.email,
      phone: v.phone,
      website: honeypot.getValue(),
      fields: {
        moveFromZip: v.fromZip,
        moveToZip: v.toZip,
        bedrooms: brData.label,
        distanceZone: zone,
        estimatedCubicFeet: calc.totalCuft,
        priceLow: calc.totalLow,
        priceHigh: calc.totalHigh,
      },
    }, {
      onSuccess: () => {
        trackEvent("generate_lead", { form_id: "hero_quote_bar", lead_source: "hero_bar", distance_zone: zone });
        setResult({ low: calc.totalLow, high: calc.totalHigh, noMax: calc.noMax });
      },
      onError: () => setSubmitError(true),
    });
  }

  const fmt = (n: number) => `$${n.toLocaleString()}`;

  if (result) {
    return (
      <div id="quote" className="w-full bg-white rounded-2xl shadow-2xl px-5 py-4 flex flex-col md:flex-row md:items-center gap-3 md:gap-6">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-8 h-8 shrink-0" style={{ color: "#16a34a" }} />
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Thanks, your estimated range</p>
            <p className="text-2xl md:text-3xl font-extrabold text-slate-900 font-display">
              {result.noMax ? `${fmt(result.low)}+` : `${fmt(result.low)} – ${fmt(result.high)}`}
            </p>
          </div>
        </div>
        <p className="text-sm text-slate-600 md:flex-1">
          A coordinator will call you within 1 hour (Mon–Sat, 7am–9pm CST) to confirm the exact price.
        </p>
        <a
          href="tel:2544355877"
          className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full font-bold text-slate-900 shadow-lg hover:brightness-95 transition whitespace-nowrap"
          style={{ backgroundColor: GOLD }}
        >
          <Phone className="w-4 h-4" /> Call to book now
        </a>
      </div>
    );
  }

  return (
    <form id="quote" onSubmit={form.handleSubmit(onSubmit)} className="w-full scroll-mt-32" noValidate>
      {honeypot.field}
      <div className="bg-white rounded-2xl shadow-2xl p-2 grid grid-cols-2 lg:flex lg:items-stretch">
        <div className="px-4 py-2.5 border-b lg:border-b-0 lg:border-r border-slate-200 lg:flex-1">
          <label className={labelCls} htmlFor="qb-from">ZIP from</label>
          <input id="qb-from" inputMode="numeric" maxLength={5} autoComplete="postal-code" className={inputCls} placeholder="75006" {...form.register("fromZip")} />
        </div>
        <div className="px-4 py-2.5 border-b lg:border-b-0 lg:border-r border-l lg:border-l-0 border-slate-200 lg:flex-1">
          <label className={labelCls} htmlFor="qb-to">ZIP to</label>
          <input id="qb-to" inputMode="numeric" maxLength={5} className={inputCls} placeholder="78701" {...form.register("toZip")} />
        </div>
        <div className="px-4 py-2.5 border-b lg:border-b-0 lg:border-r border-slate-200 col-span-2 lg:col-span-1 lg:flex-1">
          <label className={labelCls} htmlFor="qb-bed">Bedrooms</label>
          <select id="qb-bed" className={`${inputCls} cursor-pointer`} {...form.register("bedrooms")}>
            <option value="">Select size</option>
            {BEDROOM_DATA.map(d => <option key={d.bedrooms} value={String(d.bedrooms)}>{d.label}</option>)}
          </select>
        </div>
        <div className="px-4 py-2.5 border-b lg:border-b-0 lg:border-r border-slate-200 col-span-2 lg:col-span-1 lg:flex-1">
          <label className={labelCls} htmlFor="qb-phone">Phone</label>
          <input id="qb-phone" type="tel" autoComplete="tel" className={inputCls} placeholder="(214) 555-0100" {...form.register("phone")} />
        </div>
        <div className="px-4 py-2.5 col-span-2 lg:col-span-1 lg:flex-[1.3]">
          <label className={labelCls} htmlFor="qb-email">Email</label>
          <input id="qb-email" type="email" autoComplete="email" className={inputCls} placeholder="you@email.com" {...form.register("email")} />
        </div>
        <div className="p-1.5 col-span-2 lg:col-span-1 shrink-0 flex">
          <button
            type="submit"
            disabled={sendForm.isPending}
            className="w-full lg:w-auto inline-flex items-center justify-center gap-2 h-14 px-7 rounded-xl font-extrabold uppercase tracking-wide text-slate-900 shadow-lg hover:brightness-95 active:scale-[.98] transition disabled:opacity-60 whitespace-nowrap"
            style={{ backgroundColor: GOLD }}
          >
            {sendForm.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Get my free quote <ArrowRight className="w-5 h-5" /></>}
          </button>
        </div>
      </div>
      <div className="mt-2 min-h-[1.25rem] flex flex-wrap gap-x-4 gap-y-1 px-2 text-xs font-medium">
        {errors.fromZip && <span className="text-red-300">From: {errors.fromZip.message}</span>}
        {errors.toZip && <span className="text-red-300">To: {errors.toZip.message}</span>}
        {errors.bedrooms && <span className="text-red-300">{errors.bedrooms.message}</span>}
        {errors.phone && <span className="text-red-300">{errors.phone.message}</span>}
        {errors.email && <span className="text-red-300">{errors.email.message}</span>}
        {submitError && (
          <span className="text-red-300">Something went wrong. Please try again or call <a href="tel:2544355877" className="underline">(254) 435-5877</a>.</span>
        )}
        {!Object.keys(errors).length && !submitError && (
          <span className="text-white/80">Free and no obligation. A coordinator replies within 1 hour.</span>
        )}
      </div>
    </form>
  );
}
