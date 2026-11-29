import { COMPANY_IMAGE, DIRECTIONS_URL, HQ_ADDRESS, HQ_GEO, MAPS_EMBED_URL, OPENING_HOURS_SPEC, SAME_AS } from "@/data/company-links";
import { AGGREGATE_RATING } from "@/data/reviews";
import { AREA_SERVED_CITIES } from "@/data/area-served";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSendForm } from "@/lib/send-form";
import { useHoneypot } from "@/components/Honeypot";
import PublicLayout from "@/components/layout/PublicLayout";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Phone, Mail, MessageCircle, MapPin, CheckCircle } from "lucide-react";
import { useState } from "react";
import { trackEvent } from "@/lib/analytics";

const schema = z.object({
  fullName: z.string().min(2, "Name required"),
  phone: z.string().min(10, "Phone required"),
  email: z.string().email("Valid email required"),
  additionalNotes: z.string().optional(),
});

export default function Contact() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const sendForm = useSendForm();
  const honeypot = useHoneypot();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", phone: "", email: "", additionalNotes: "" },
  });

  const onSubmit = (values: z.infer<typeof schema>) => {
    sendForm.mutate({
      formType: "contact",
      formLabel: "Contact form",
      name: values.fullName,
      email: values.email,
      phone: values.phone,
      website: honeypot.getValue(),
      fields: { message: values.additionalNotes ?? "" },
    }, {
      onSuccess: () => {
        trackEvent("generate_lead", { form_id: "contact_form", lead_source: "website_form" });
        setSubmitted(true);
        toast({ title: "Message sent!", description: "We'll reach out within 1 business hour." });
      },
      onError: () => toast({ title: "Error", description: "Please try again or call us directly.", variant: "destructive" }),
    });
  };

  return (
    <PublicLayout>
      <SeoHead
        title="Contact Us | Free Moving Quote | One World Van Lines"
        description="Get a free, no-obligation moving quote. Call (254) 435-5877 or send a message — we respond within the hour. Serving DFW and Greater Austin."
        canonical="/contact"
        schema={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          "name": "Contact One World Van Lines",
          "url": "https://oneworldvanlines.net/contact",
          "description": "Contact One World Van Lines for a free, no-obligation moving quote. Call (254) 435-5877 or send a message — we respond within the hour.",
          "mainEntity": {
            "@type": "LocalBusiness",
            "name": "One World Van Lines",
            ...(AGGREGATE_RATING ? { "aggregateRating": AGGREGATE_RATING } : {}),
            "telephone": "+1-254-435-5877",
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
            "foundingDate": "2012",
            "image": COMPANY_IMAGE,
            "priceRange": "$$",
            "openingHoursSpecification": OPENING_HOURS_SPEC
          }
        }}
      />
      <div className="max-w-6xl mx-auto px-4 pt-10 md:pt-12 pb-20">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">Contact One World Van Lines — Free Moving Quote</h1>
          <p className="text-muted-foreground text-lg">We respond to all inquiries within 1 business hour during operating hours (Mon–Sat, 7am–9pm CST).</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <div className="space-y-8 mb-10">
              {[
                { icon: Phone, label: "Call or Text", value: "(254) 435-5877", href: "tel:2544355877" },
                { icon: MessageCircle, label: "WhatsApp", value: "Message us on WhatsApp", href: "https://wa.me/12544355877" },
                { icon: Mail, label: "Email", value: "Sales@oneworldvanlines.net", href: "mailto:Sales@oneworldvanlines.net" },
                { icon: MapPin, label: "Headquarters", value: HQ_ADDRESS, href: DIRECTIONS_URL },
                { icon: MapPin, label: "Service Areas", value: "DFW Metroplex & Greater Austin, TX", href: "/areas" },
              ].map(contact => {
                const Icon = contact.icon;
                return (
                  <a key={contact.label} href={contact.href} className="flex items-start gap-4 group">
                    <div className="w-10 h-10 bg-secondary flex items-center justify-center rounded shrink-0">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground font-medium">{contact.label}</div>
                      <div className="text-foreground font-medium group-hover:text-primary transition-colors">{contact.value}</div>
                    </div>
                  </a>
                );
              })}
            </div>
            <div className="mb-10 rounded-xl overflow-hidden border border-border shadow-sm">
              <iframe
                src={MAPS_EMBED_URL}
                title="One World Van Lines — 2305 Belt Line Rd Ste 120B, Carrollton, TX 75006"
                className="w-full h-64 block"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <div className="flex items-center justify-between gap-3 flex-wrap bg-muted/50 px-4 py-3">
                <span className="text-sm text-muted-foreground">{HQ_ADDRESS}</span>
                <div className="flex items-center gap-4">
                  <a href={DIRECTIONS_URL} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary hover:underline">Get Directions</a>
                  <a href={SAME_AS[0]} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-primary hover:underline">View on Google</a>
                </div>
              </div>
            </div>
            <div className="bg-primary text-primary-foreground rounded-xl p-6">
              <h3 className="font-serif font-bold text-xl mb-2">Prefer a quick estimate?</h3>
              <p className="text-primary-foreground/70 text-sm mb-4">Use our free calculator for an instant price range based on your specific inventory.</p>
              <a href="/calculator" className="inline-block bg-secondary text-secondary-foreground px-6 py-2 rounded font-semibold text-sm hover:bg-secondary/90 transition-colors">Open Calculator</a>
            </div>
          </div>

          <div>
            {submitted ? (
              <div className="text-center py-16">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-serif font-bold mb-2">Message Received</h3>
                <p className="text-muted-foreground">One of our coordinators will reach out to you shortly at the contact info you provided.</p>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  {honeypot.field}
                  <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="phone" render={({ field }) => (
                    <FormItem><FormLabel>Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="additionalNotes" render={({ field }) => (
                    <FormItem><FormLabel>Message (optional)</FormLabel><FormControl><Textarea rows={4} placeholder="Tell us about your move..." {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <Button type="submit" className="w-full" disabled={sendForm.isPending}>
                    {sendForm.isPending ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              </Form>
            )}
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
