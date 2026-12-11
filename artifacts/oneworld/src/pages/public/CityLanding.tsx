import { cityEntity } from "@/data/area-served";
import { useParams, Link } from "wouter";
import PublicLayout from "@/components/layout/PublicLayout";
import SeoHead from "@/components/SeoHead";
import NotFound from "@/pages/not-found";
import { MapPin, Phone, CheckCircle2, ArrowRight, Star, Truck, Shield, Award } from "lucide-react";
import MoveDatePicker from "@/components/ui/MoveDatePicker";
import { useSendForm } from "@/lib/send-form";
import { useHoneypot } from "@/components/Honeypot";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
import { motion } from "framer-motion";
import { cityBlogLinks } from "@/data/blog-crosslinks";

type Neighborhood = {
  name: string;
  note: string;
};

type CityData = {
  name: string;
  state: string;
  isHQ?: boolean;
  headline: string;
  metaTitle: string;
  metaDesc: string;
  intro: string;
  body: string[];
  neighborhoods?: Neighborhood[];
  nearbyAreas: string[];
  services: string[];
  zipCodes?: string[];
  faqs?: { q: string; a: string }[];
};

function getServiceLink(service: string): string | null {
  const s = service.toLowerCase();
  if (s.includes("long-distance") || s.includes("long distance") || s.includes("interstate") || s.includes("cross-country") || s.includes("cross country")) return "/services/long-distance";
  if (s.includes("apartment") || s.includes("high-rise") || s.includes("condo")) return "/services/apartment";
  if (s.includes("commercial") || s.includes("office relocation") || s.includes("office and")) return "/services/commercial";
  if (s.includes("packing") || s.includes("unpacking")) return "/services/packing";
  if (s.includes("storage")) return "/services/storage";
  if (s.includes("piano") || s.includes("specialty") || s.includes("safe") || s.includes("antique") || s.includes("fine art") || s.includes("pool table")) return "/services/specialty";
  if (s.includes("local") || s.includes("residential")) return "/services/local";
  return null;
}

function getAreaLink(area: string): string {
  const slug = area.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  return slug in cityData ? `/locations/${slug}` : "/areas";
}

export const cityData: Record<string, CityData> = {
  carrollton: {
    name: "Carrollton", state: "TX", isHQ: true,
    metaTitle: "Carrollton Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers headquartered in Carrollton, TX. We know every neighborhood. Free estimate — call (254) 435-5877.",
    headline: "Carrollton's Licensed Moving Company — Headquartered Here",
    intro: "One World Van Lines is headquartered right here in Carrollton, TX. We know every neighborhood in this city — from Josey Ranch to Old Carrollton — and our crews move families and businesses throughout Carrollton every week.",
    body: [
      "Carrollton is a diverse, fast-growing city at the crossroads of Dallas, Denton, and Collin counties. Whether you're moving within Carrollton, relocating to another DFW city, or heading long-distance, our crews are based right here and ready to go.",
      "We serve every ZIP code in Carrollton: 75006, 75007, 75010, and 75011. Apartments near the DART Green Line? High-rise condos near I-35? Single-family homes in Prestonwood? We've moved them all.",
      "Our Carrollton customers get priority scheduling and some of our fastest response times. Call us at (254) 435-5877 and a coordinator will get back to you within the hour."
    ],
    neighborhoods: [
      { name: "Josey Ranch", note: "Master-planned community with strict HOA move-in rules — we handle the coordination." },
      { name: "Prestonwood", note: "Established neighborhood with large homes and narrow cul-de-sacs our crew knows well." },
      { name: "Old Carrollton", note: "Older homes requiring careful furniture navigation — our specialty." },
      { name: "Indian Creek", note: "Golf community with gated sections — we coordinate access ahead of time." },
      { name: "Keller Springs", note: "Apartment-heavy corridor near DART — elevator scheduling included." },
    ],
    nearbyAreas: ["Addison", "Farmers Branch", "Coppell", "Lewisville", "The Colony", "Irving", "Plano", "Richardson"],
    services: ["Local moves within Carrollton", "Moves to or from any DFW city", "Long-distance moves from Carrollton", "Apartment and condo moves", "Office and commercial relocation", "Full packing and unpacking service", "Piano and specialty item moving", "Labor-only moving (loading/unloading)"],
    zipCodes: ["75006", "75007", "75010", "75011"],
    faqs: [
      { q: "How much does it cost to move in Carrollton?", a: "Local Carrollton move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Are you based in Carrollton?", a: "Yes — our headquarters is at 2305 Belt Line Rd Ste 120B, Carrollton, TX 75006. We're local and respond fast." },
    ],
  },
  dallas: {
    name: "Dallas", state: "TX",
    metaTitle: "Dallas Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Dallas, TX. Serving Uptown, Downtown, Oak Lawn, Deep Ellum, Lakewood & more. Free estimate — call (254) 435-5877.",
    headline: "Dallas Moving Company — All Neighborhoods, Every Zip Code",
    intro: "One World Van Lines serves every corner of Dallas — from Uptown high-rises and Deep Ellum lofts to Lakewood bungalows, Preston Hollow estates, and Oak Cliff homes. Licensed, bonded, insured, and transparent on pricing.",
    body: [
      "Moving in Dallas requires knowing the city — which buildings require elevator reservations and COI paperwork, which streets have parking restrictions, and how to navigate peak-hour traffic. Our Dallas-area crews have the local knowledge to handle every block.",
      "We've moved customers in Uptown, Highland Park, University Park, M Streets, Lakewood, Bishop Arts District, Oak Cliff, South Dallas, Lake Highlands, Deep Ellum, Knox-Henderson, Oak Lawn, Greenville Avenue, and everywhere in between.",
      "Whether you need local Dallas movers, a high-rise apartment move, a commercial office relocation, or a long-distance move from Dallas to Austin or Houston — call (254) 435-5877 for a same-day estimate.",
      "From our Carrollton headquarters, downtown Dallas is roughly an 18-mile run straight down I-35E — close enough that our crews are often at Uptown and Oak Lawn buildings within half an hour of dispatch."
    ],
    neighborhoods: [
      { name: "Uptown", note: "High-rise freight elevators, loading dock reservations, and COI paperwork — we handle it all before move day." },
      { name: "Deep Ellum", note: "Loft conversions with industrial freight elevators and steep concrete stairs. We bring the right equipment." },
      { name: "Oak Lawn", note: "Dense apartment complexes with limited parking and move-in windows. We schedule around your building's rules." },
      { name: "Lakewood", note: "Tree-lined streets with narrow driveways and 1940s floor plans that don't fit standard furniture paths — we know every corner." },
      { name: "Bishop Arts", note: "Charming bungalows with narrow alleys and street-parking-only access. Our crew stages smart." },
      { name: "Preston Hollow", note: "Large estate homes requiring oversized equipment and an extended crew for high-value moves." },
      { name: "M Streets", note: "Historic neighborhood with tight turns and mature trees. Our drivers navigate it daily." },
      { name: "Knox-Henderson", note: "Mix of high-rises and walkups — we coordinate building access in advance." },
      { name: "Lake Highlands", note: "Family-friendly neighborhood — we move everything from starter homes to 4,000 sq ft properties." },
      { name: "Highland Park / University Park", note: "Park Cities moves requiring white-glove care for high-value furniture and art." },
    ],
    nearbyAreas: ["Plano", "Irving", "Garland", "Richardson", "Carrollton", "Mesquite", "Arlington", "Addison"],
    services: [
      "Dallas apartment and high-rise moves (elevator/COI coordination included)",
      "Local moves within Dallas — any neighborhood",
      "Commercial office relocation in Dallas",
      "Long-distance moves from Dallas to Austin, Houston, San Antonio",
      "Piano moving in Dallas (upright, baby grand, concert grand)",
      "Specialty item moves — safes, antiques, fine art",
      "Full packing and unpacking service",
      "Labor-only moving (load/unload your rental truck)",
    ],
    zipCodes: ["75201","75202","75204","75205","75206","75207","75208","75209","75214","75215","75216","75218","75219","75220","75223","75224","75225","75226","75227","75228","75229","75230","75231","75232","75233","75235","75238","75240","75243","75244","75248","75251","75252"],
    faqs: [
      { q: "Who are the best movers in Dallas TX?", a: "One World Van Lines is a licensed, bonded, and insured direct carrier serving the Dallas area. We offer transparent pricing with no hidden fees and a dedicated coordinator assigned to every move." },
      { q: "How much does it cost to hire movers in Dallas?", a: "Local Dallas move costs vary by crew size, hours worked, and home size. Long-distance moves are quoted with binding estimates. We never charge hidden fees — call (254) 435-5877 for a free itemized quote." },
      { q: "Do you move high-rise apartments in Uptown Dallas?", a: "Yes — Uptown, Victory Park, and Downtown high-rises are a specialty. We handle elevator reservations, COI documentation, and loading dock scheduling as part of every move." },
      { q: "Do you move pianos in Dallas?", a: "Yes. We move upright pianos, baby grands, and concert grands throughout DFW using trained specialists and proper equipment. Call (254) 435-5877 for a piano moving quote." },
    ],
  },
  plano: {
    name: "Plano", state: "TX",
    metaTitle: "Plano Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Plano, TX. Local and long-distance moving in West Plano, Legacy, and all ZIP codes. Free estimate — call (254) 435-5877.",
    headline: "Professional Movers in Plano, TX — Local & Long-Distance",
    intro: "One World Van Lines serves all of Plano — from the Legacy business corridor to West Plano master-planned communities to the apartment complexes near US-75. Fast response, transparent pricing, trained crews.",
    body: [
      "Plano is one of DFW's largest and most prosperous cities, home to corporate headquarters, master-planned neighborhoods, and a diverse population of families and young professionals constantly on the move.",
      "We handle local moves within Plano and between Plano and anywhere in DFW or Texas. Our crews know Plano's apartment buildings, high-rise corridors near Legacy Drive, and gated communities in West Plano.",
      "Plano ZIP codes served: 75023, 75024, 75025, 75026, 75074, 75075, 75093, 75094.",
      "Plano sits about 12 miles east of our Carrollton HQ along the President George Bush Turnpike, one of the shortest dispatch runs on our map — same-day estimates here are the norm, not the exception."
    ],
    neighborhoods: [
      { name: "Legacy West", note: "Corporate campus area with luxury apartments — we handle elevator scheduling and COI." },
      { name: "West Plano", note: "Master-planned communities with HOA move-in requirements we manage for you." },
      { name: "Downtown Plano", note: "Historic district with older buildings requiring careful navigation." },
      { name: "Willow Bend", note: "Upscale neighborhood — white-glove care for high-value furniture." },
    ],
    nearbyAreas: ["Frisco", "Allen", "McKinney", "Richardson", "Garland", "Carrollton", "Dallas"],
    services: ["Local Plano moves", "Apartment moves near Plano Parkway", "Office moves in the Legacy corridor", "Long-distance moves from Plano", "Piano and specialty item moving", "Full packing service"],
    zipCodes: ["75023", "75024", "75025", "75026", "75074", "75075", "75093", "75094"],
    faqs: [
      { q: "How much do movers cost in Plano TX?", a: "Plano local move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees. Call (254) 435-5877 or get a quote online." },
      { q: "Do you move offices in the Legacy West corporate campus?", a: "Yes — Legacy West office relocations are a regular part of our commercial schedule, and we work evenings and weekends to avoid disrupting business hours." },
    ],
  },
  frisco: {
    name: "Frisco", state: "TX",
    metaTitle: "Frisco Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Frisco, TX. Local and long-distance moves throughout Frisco. Free estimate — call (254) 435-5877.",
    headline: "Moving Company in Frisco, TX — Fast, Reliable, Transparent",
    intro: "One World Van Lines is licensed, bonded, and insured to serve Frisco. America's fastest-growing city deserves movers who can keep up — and we do.",
    body: [
      "Frisco has exploded over the past decade, bringing thousands of new families and businesses to master-planned communities throughout the city. Demand for moving services is constant and high.",
      "We serve all of Frisco — from Starwood and Stonebriar to the new developments along DNT and Fields at Panther Creek. Our crews know the HOA move-in requirements, gate codes, and elevator protocols of Frisco's top communities.",
      "Whether you're arriving in Frisco from another state or relocating within the city, call (254) 435-5877 for a same-day quote.",
      "Our Carrollton headquarters is only about 15 miles down the Dallas North Tollway from Frisco, so crews routinely make the run north in under 25 minutes outside rush hour."
    ],
    neighborhoods: [
      { name: "Starwood", note: "Gated community — we coordinate access and HOA move-in rules in advance." },
      { name: "Stonebriar", note: "Established community near PGA headquarters with large homes." },
      { name: "Fields", note: "New development — new construction move-in setup is a specialty." },
      { name: "The Canals at Grand Park", note: "Urban mixed-use — we handle elevator and parking coordination." },
    ],
    nearbyAreas: ["Plano", "McKinney", "Allen", "Little Elm", "The Colony", "Prosper", "Celina"],
    services: ["Local moves within Frisco", "Moves from Frisco to any DFW city", "Long-distance moves to/from Frisco", "New construction move-in setup", "Commercial office moves in Frisco", "Full packing service"],
    zipCodes: ["75033", "75034", "75035", "75036"],
    faqs: [
      { q: "How much do movers cost in Frisco, TX?", a: "Frisco move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get an instant quote online." },
      { q: "Do you handle new-construction move-ins in Frisco?", a: "Yes — new-construction move-ins are one of our most common Frisco jobs, and we coordinate with builder walk-through and closing schedules to keep move day on track." },
    ],
  },
  mckinney: {
    name: "McKinney", state: "TX",
    metaTitle: "McKinney Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in McKinney, TX. Downtown McKinney, Craig Ranch, Tucker Hill & all ZIP codes. Free estimate — call (254) 435-5877.",
    headline: "McKinney, TX Moving Company — Historic Downtown to New Build",
    intro: "One World Van Lines moves McKinney families and businesses throughout the city — from historic downtown lofts and Adriatica Village to Craig Ranch, Tucker Hill, and new construction all over Collin County.",
    body: [
      "McKinney offers a rare combination of small-town charm and rapid growth. Its historic downtown district, diverse housing stock, and expanding business community make it one of DFW's most desirable addresses.",
      "McKinney National Airport and the growing corporate presence along US-380 mean we handle a steady mix of corporate relocations alongside family and downtown moves.",
      "We serve all McKinney ZIP codes: 75069, 75070, 75071, 75072. Whether you're moving into a new Lennar home in Tucker Hill or out of a downtown apartment above a restaurant, our crew handles it with care.",
      "McKinney is roughly a 25-mile run from our Carrollton HQ via SH-121 and US-75 — a corridor our drivers cover several times a week for Collin County moves."
    ],
    neighborhoods: [
      { name: "Historic Downtown McKinney", note: "Lofts and older buildings above restaurants — we navigate tight staircases." },
      { name: "Craig Ranch", note: "Master-planned community with HOA move-in rules we coordinate for you." },
      { name: "Tucker Hill", note: "New construction with careful move-in timelines." },
      { name: "Adriatica Village", note: "European-style community requiring careful parking and access coordination." },
    ],
    nearbyAreas: ["Frisco", "Allen", "Plano", "Prosper", "Fairview", "Celina"],
    services: ["Local McKinney moves", "New build move-ins", "Moves from McKinney to Austin", "Specialty item moves (piano, safe)", "Full packing service"],
    zipCodes: ["75069", "75070", "75071", "75072"],
    faqs: [
      { q: "Do you move new construction homes in McKinney?", a: "Yes. We move into Craig Ranch, Tucker Hill, and other new-build communities regularly and coordinate builder walk-through timing so your move-in day goes smoothly." },
      { q: "How far in advance should I book a McKinney move?", a: "We recommend 1-2 weeks for local McKinney moves and 3-4 weeks for long-distance moves out of McKinney, especially during peak summer season." },
      { q: "Do you handle corporate relocations near US-380?", a: "Yes — as more companies open offices along the US-380 corridor, we regularly coordinate corporate relocations timed to new job start dates." },
    ],
  },
  allen: {
    name: "Allen", state: "TX",
    metaTitle: "Allen Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Allen, TX. Local and long-distance moving throughout Allen. Free estimate — call (254) 435-5877.",
    headline: "Movers in Allen, TX — Collin County Specialists",
    intro: "One World Van Lines serves Allen with the same quality crew and transparent pricing we're known for across DFW. Quick response, trained movers, real estimates.",
    body: [
      "Allen, Texas is one of the most desirable cities in Collin County, consistently ranked among the best places to live in America. Located along US-75 (Central Expressway) with access to SH-121 (Sam Rayburn Tollway), Allen connects easily to Plano, Frisco, McKinney, and the greater DFW metroplex.",
      "Allen is one of DFW's most family-friendly cities, growing fast — and so is our schedule in Allen. We move homes, apartments, and offices throughout the city, serving every Allen ISD neighborhood across ZIP codes 75002 and 75013.",
      "From Carrollton, our crews reach Allen in about 30 minutes via the George Bush Turnpike and US-75, keeping arrival windows tight for Collin County move days."
    ],
    neighborhoods: [
      { name: "Watters Creek", note: "Mixed-use district along US-75 — we coordinate parking and access for apartment and townhome moves." },
      { name: "Twin Creeks", note: "Established master-planned community with HOA move-in rules we manage for you." },
      { name: "Exchange Parkway corridor", note: "Newer developments and apartments — fast scheduling and elevator coordination." },
      { name: "Bethany Drive / McDermott Road", note: "Family neighborhoods with larger homes our crews navigate daily." },
    ],
    nearbyAreas: ["Plano", "McKinney", "Frisco", "Richardson"],
    services: [
      "Local moves within Allen and surrounding Collin County cities",
      "Allen to Plano moves (10 minutes south on US-75)",
      "Allen to Frisco moves (15 minutes west on SH-121)",
      "Allen to McKinney moves (15 minutes north on US-75)",
      "Long-distance moves from Allen to anywhere nationwide",
      "Packing services for Allen homes and apartments",
      "Piano and specialty item moving",
    ],
    zipCodes: ["75002", "75013"],
    faqs: [
      { q: "How much do movers cost in Allen, TX?", a: "Allen move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees. Call (254) 435-5877 or get an instant quote online." },
      { q: "How long does an Allen to Plano or Frisco move take?", a: "Allen to Plano is about 10 minutes south on US-75 and Allen to Frisco about 15 minutes west on SH-121, so most are same-day moves — typically 3–6 hours depending on home size and access." },
    ],
  },
  irving: {
    name: "Irving", state: "TX",
    metaTitle: "Irving Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Irving, TX. Las Colinas, DFW Airport area & beyond. Free estimate — call (254) 435-5877.",
    headline: "Irving TX Moving Company — Las Colinas & Corporate Relocation",
    intro: "Irving is one of DFW's most connected cities — corporate headquarters, international airport access, and the Las Colinas urban center. One World Van Lines handles corporate and residential moves throughout.",
    body: [
      "Irving, Texas is home to Las Colinas — one of the most significant business and residential districts in North Texas — as well as DFW International Airport, making it a major hub for both corporate relocations and residential moves.",
      "Irving's corporate corridor along SH-114 and Las Colinas Boulevard is home to dozens of Fortune 500 company offices. Our commercial moving team specializes in office relocations for Irving businesses — from small office suites to full-floor corporate moves — with evening and weekend scheduling to minimize business disruption.",
      "We serve all Irving ZIP codes: 75038, 75039, 75061, 75062, and 75063.",
      "Irving is one of our closest service cities — about 12 miles south of our Carrollton headquarters via I-35E and MacArthur Boulevard, often a 20-minute dispatch."
    ],
    neighborhoods: [
      { name: "Las Colinas", note: "Urban center around MacArthur Blvd and Lake Carolyn — high-rise luxury apartments and corporate campuses with elevator and COI coordination." },
      { name: "Valley Ranch", note: "Northeast Irving near SH-114 — established neighborhood with large homes and mature trees." },
      { name: "North Irving (SH-183)", note: "Airport Freeway corridor — apartments and family homes with quick access routes." },
      { name: "South Irving (Loop 12 / Hwy 356)", note: "Older established neighborhoods our crews know well." },
      { name: "Entertainment District", note: "Toyota Music Factory area — newer apartments with parking and elevator coordination." },
    ],
    nearbyAreas: ["Coppell", "Carrollton", "Grand Prairie", "Arlington", "Dallas", "Grapevine"],
    services: [
      "Las Colinas apartment and high-rise moves (elevator/COI coordination)",
      "Corporate and full-floor office relocation in Irving",
      "Local Irving moves — any neighborhood",
      "Airport-area moves near DFW International",
      "Long-distance moves from Irving nationwide",
      "Full packing and unpacking service",
    ],
    zipCodes: ["75038", "75039", "75061", "75062", "75063"],
    faqs: [
      { q: "Do you handle corporate office moves in Las Colinas?", a: "Yes — office relocation in Las Colinas and along the SH-114 corridor is a specialty. We schedule evenings and weekends to minimize downtime and handle everything from small suites to full-floor moves. Call (254) 435-5877." },
      { q: "How much do movers cost in Irving, TX?", a: "Irving move costs vary by crew size, hours worked, and home size. We give free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
    ],
  },
  "fort-worth": {
    name: "Fort Worth", state: "TX",
    metaTitle: "Fort Worth Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Fort Worth, TX. Serving Cultural District, Sundance Square, TCU area & more. Free estimate — call (254) 435-5877.",
    headline: "Fort Worth Movers — Licensed, Insured & Local to DFW",
    intro: "One World Van Lines brings the same premium moving experience to Fort Worth. From the Cultural District to Sundance Square to Magnolia Avenue — trained crews, honest pricing, no surprises.",
    body: [
      "Fort Worth has its own distinct identity within DFW — and its own moving needs. The city's mix of historic neighborhoods, new suburban development, and commercial expansion keeps our crews busy year-round.",
      "We serve all Fort Worth ZIP codes. Whether you're moving to a new home in Aledo, a condo near Magnolia Avenue, or relocating your business from downtown, we have the crew and equipment to get it done.",
      "Fort Worth is roughly 35 miles southwest of our Carrollton HQ — our crews run SH-121 through the Mid-Cities or drop down I-35W depending on the neighborhood, and we schedule around both rush-hour windows."
    ],
    neighborhoods: [
      { name: "Cultural District", note: "Museum row area — white-glove care for art and fragile items." },
      { name: "Sundance Square", note: "Downtown condos and lofts — elevator and parking coordination included." },
      { name: "Magnolia Avenue", note: "Trendy walkable neighborhood with older building quirks our crew knows." },
      { name: "Near Southside", note: "Mix of apartments and bungalows — tight street parking managed." },
      { name: "TCU Area", note: "Student and family moves near TCU campus." },
    ],
    nearbyAreas: ["Hurst", "Euless", "Bedford", "Arlington", "Burleson", "Keller", "Mansfield"],
    services: ["Local Fort Worth moves", "Cultural District area moves", "TCU / near-campus moves", "Suburban home moving", "Commercial moves in Fort Worth", "Long-distance from Fort Worth"],
    faqs: [
      { q: "Do you move condos and lofts in downtown Fort Worth?", a: "Yes — Sundance Square and the surrounding downtown lofts are a regular part of our schedule. We coordinate freight elevator reservations and building COI requirements in advance." },
      { q: "How much does it cost to hire movers in Fort Worth?", a: "Fort Worth move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
    ],
  },
  arlington: {
    name: "Arlington", state: "TX",
    metaTitle: "Arlington Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Arlington, TX. AT&T Stadium area, UT Arlington & beyond. Free estimate — call (254) 435-5877.",
    headline: "Arlington TX Moving Company — Between Dallas and Fort Worth",
    intro: "One World Van Lines serves Arlington with reliable, professional crews. Midway between Dallas and Fort Worth, we cover all of Arlington's neighborhoods — from Globe Life Field to UT Arlington to the quiet eastern suburbs.",
    body: [
      "Arlington is one of the largest cities in DFW — a city that spans from the entertainment district near Globe Life Field and AT&T Stadium to quiet residential suburbs in its eastern and southern reaches, with a population that ranks among the largest in Texas.",
      "We handle Arlington moves with the same standards we bring to every job: on time, careful, and transparent about pricing. Our crews are familiar with the parking and loading-dock rules around the entertainment district as well as the older, mature neighborhoods on the east side.",
      "We serve Arlington ZIP codes including 76001, 76002, 76006, 76010, 76011, 76013, 76014, 76015, 76016, and 76017, along with the surrounding suburbs.",
      "Our trucks reach Arlington from Carrollton in about 40 minutes via the George Bush Turnpike and SH-360, a route we drive weekly for entertainment-district apartments and family homes alike."
    ],
    neighborhoods: [
      { name: "Entertainment District", note: "High-rise apartments and condos near AT&T Stadium and Globe Life Field — event-day scheduling handled." },
      { name: "UT Arlington area", note: "Student and family apartment moves near campus, with tight turnaround windows." },
      { name: "Viridian", note: "Master-planned lakeside community on the north side with HOA move-in coordination." },
      { name: "South Arlington", note: "Established single-family neighborhoods with mature trees and driveways our crews plan around." },
    ],
    nearbyAreas: ["Grand Prairie", "Mansfield", "Irving", "Fort Worth", "Euless", "Bedford"],
    services: ["Local Arlington moves", "Apartment moves near UT Arlington", "Long-distance moves from Arlington", "Commercial office moves", "Sports district area moves"],
    faqs: [
      { q: "Can you move around Cowboys or Rangers game days?", a: "Yes — we plan Entertainment District moves around the event schedule so trucks and crews aren't caught in stadium traffic. Let us know your address when you book so we can route around game days." },
      { q: "How much does it cost to hire movers in Arlington, TX?", a: "Arlington move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
    ],
  },
  richardson: {
    name: "Richardson", state: "TX",
    metaTitle: "Richardson Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Richardson, TX. Telecom Corridor, UTD area & all neighborhoods. Free estimate — call (254) 435-5877.",
    headline: "Richardson TX Movers — Telecom Corridor & Beyond",
    intro: "One World Van Lines serves all of Richardson — from the Telecom Corridor tech campuses to UTD student housing to established neighborhoods like Arapaho Estates and Sherrill Park.",
    body: [
      "Richardson is home to one of the highest concentrations of technology companies in Texas. Employee relocations, apartment moves near UTD, and family home moves keep our crews busy year-round.",
      "Richardson sits along US-75 (Central Expressway) between Dallas and Plano, giving quick access across the northern DFW corridor. Established neighborhoods like Canyon Creek and Prairie Creek sit alongside newer apartment communities near the tech corridor, so our crews handle everything from single-story ranch homes to third-floor walk-ups.",
      "We serve all Richardson ZIP codes: 75080, 75081, 75082, 75083.",
      "Richardson is barely 10 miles east of our Carrollton headquarters along the George Bush Turnpike — among the fastest response times anywhere in our DFW service area."
    ],
    neighborhoods: [
      { name: "Canyon Creek", note: "Established single-family neighborhood with mature trees near Coit Road." },
      { name: "CityLine / Telecom Corridor", note: "Corporate campuses and newer apartments — elevator and COI coordination handled." },
    ],
    nearbyAreas: ["Plano", "Garland", "Dallas", "Allen", "McKinney"],
    services: ["Local Richardson moves", "Telecom Corridor office relocations", "UTD-area apartment moves", "Long-distance moves from Richardson"],
    zipCodes: ["75080", "75081", "75082", "75083"],
    faqs: [
      { q: "Do you handle office relocations in the Telecom Corridor?", a: "Yes — we schedule Telecom Corridor office moves during evenings and weekends to minimize downtime, and coordinate building access and loading-dock reservations in advance." },
      { q: "Do you move UTD student apartments?", a: "Yes, we regularly move students in and out of apartment communities near UT Dallas, including tight move-out windows at the end of each semester." },
      { q: "Do you move between Richardson and Plano or Dallas?", a: "Yes — Richardson sits right along US-75 between the two, so these are short, frequent moves for our crews." },
    ],
  },
  garland: {
    name: "Garland", state: "TX",
    metaTitle: "Garland Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Garland, TX. Residential, apartment & commercial moving throughout Garland. Free estimate — call (254) 435-5877.",
    headline: "Garland TX Moving Company — Local & Long-Distance Movers",
    intro: "One World Van Lines serves all of Garland with professional, transparent moving services. Whether you're moving within Garland or heading to another DFW city, our trained crews are ready.",
    body: [
      "Garland is a large, diverse city east of Dallas with a mix of single-family homes, apartment communities, and commercial properties along the I-635 (LBJ Freeway) and George Bush Turnpike corridors.",
      "Our crews cover Garland end to end — from the older, established neighborhoods near downtown to newer subdivisions toward Rowlett and Sachse. We handle everything from small apartment loads to full multi-bedroom family homes.",
      "We serve all Garland ZIP codes including 75040, 75041, 75042, 75043, 75044, 75045.",
      "Garland sits about 20 miles east of our Carrollton HQ via the George Bush Turnpike, a straight shot our crews make regularly for both local and long-distance load-ups."
    ],
    neighborhoods: [
      { name: "Downtown Garland", note: "Established homes near the historic square with older layouts our crews navigate carefully." },
      { name: "North Garland", note: "Newer subdivisions near the George Bush Turnpike with straightforward truck access." },
    ],
    nearbyAreas: ["Richardson", "Dallas", "Mesquite", "Rowlett", "Sachse"],
    services: ["Local Garland moves", "Apartment moves in Garland", "Long-distance from Garland", "Office and commercial relocation"],
    zipCodes: ["75040", "75041", "75042", "75043", "75044"],
    faqs: [
      { q: "Do you move apartments in Garland?", a: "Yes — apartment moves are one of the most common jobs we do in Garland. We coordinate elevator reservations and building move-in windows in advance so nothing gets delayed." },
      { q: "How much does it cost to hire movers in Garland, TX?", a: "Garland move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move families relocating to newer subdivisions near Rowlett or Sachse?", a: "Yes — we regularly handle moves into Garland's newer subdivisions toward Rowlett and Sachse, coordinating around builder and HOA schedules." },
    ],
  },
  mesquite: {
    name: "Mesquite", state: "TX",
    metaTitle: "Mesquite Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Mesquite, TX. Local and long-distance moving throughout Mesquite. Free estimate — call (254) 435-5877.",
    headline: "Mesquite TX Moving Company — Trusted Local Movers",
    intro: "One World Van Lines serves Mesquite with the same quality and transparency we bring to all of DFW. Fast response, no hidden fees, trained crews.",
    body: [
      "Mesquite is a family-friendly city southeast of Dallas with established neighborhoods, growing suburban communities, and easy access to I-635 (LBJ Freeway) and I-30, making it a convenient base for commuters into downtown Dallas.",
      "Whether you're upgrading to a larger home in one of Mesquite's newer subdivisions or moving into an apartment near Town East Mall, our crews handle the job with the same transparent pricing we bring to every DFW city.",
      "ZIP codes served: 75149, 75150, 75181, 75185.",
      "From Carrollton, Mesquite is roughly a 30-mile run around I-635 — our dispatchers time these moves outside LBJ's peak congestion windows to protect your arrival slot."
    ],
    neighborhoods: [
      { name: "Town East", note: "Established neighborhoods near Town East Mall with a mix of single-family homes and apartment complexes." },
      { name: "Rodeo City / East Mesquite", note: "Newer subdivisions with larger lots — our crews plan for longer driveways and two-story homes." },
      { name: "Northwest Mesquite", note: "Close to Garland and I-635, popular with commuters relocating within DFW." },
    ],
    nearbyAreas: ["Garland", "Balch Springs", "Rowlett", "Dallas", "Sunnyvale"],
    services: ["Local Mesquite moves", "Apartment moves", "Long-distance from Mesquite", "Office relocation"],
    zipCodes: ["75149", "75150", "75181", "75185"],
    faqs: [
      { q: "How much does it cost to hire movers in Mesquite, TX?", a: "Mesquite move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move from Mesquite to other DFW suburbs?", a: "Yes — Mesquite to Garland, Rowlett, or Dallas moves are common same-day jobs for our crews thanks to quick access via I-635 and I-30." },
    ],
  },
  denton: {
    name: "Denton", state: "TX",
    metaTitle: "Denton Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Denton, TX. UNT, TWU & all Denton neighborhoods. Free estimate — call (254) 435-5877.",
    headline: "Denton TX Moving Company — UNT Area & Beyond",
    intro: "One World Van Lines serves all of Denton — from university housing near UNT and TWU to Robson Ranch and growing suburban developments on the south side.",
    body: [
      "Denton is a college town with a vibrant arts scene and rapidly growing population. Student moves, family moves, and corporate relocations keep our schedule full year-round.",
      "The city's historic downtown square sits alongside growing subdivisions on the south side near Robson Ranch, so our crews handle everything from tight apartment stairwells near campus to larger single-story homes with longer driveways.",
      "We serve all Denton ZIP codes: 76201, 76205, 76207, 76208, 76209, 76210.",
      "Denton is a straight 25-mile shot north of our Carrollton headquarters up I-35E — a corridor we drive constantly for UNT and TWU student moves and family relocations alike."
    ],
    neighborhoods: [
      { name: "Historic Downtown Denton", note: "Older homes near the square with narrower streets our crews plan for." },
      { name: "Robson Ranch", note: "Active-adult community on the south side with HOA move-in coordination." },
    ],
    nearbyAreas: ["Lewisville", "Flower Mound", "Corinth", "Highland Village", "Little Elm"],
    services: ["UNT and TWU area student moves", "Local Denton moves", "Long-distance from Denton", "Senior move management (Robson Ranch area)"],
    zipCodes: ["76201", "76205", "76207", "76208", "76210"],
    faqs: [
      { q: "Do you handle move-in/move-out for UNT or TWU students?", a: "Yes — semester turnover is one of our busiest times in Denton. We work around tight dorm and apartment move-out windows and can handle small loads as well as full households." },
      { q: "How much does it cost to hire movers in Denton, TX?", a: "Denton move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move seniors into Robson Ranch or other active-adult communities?", a: "Yes — we coordinate senior move management for Robson Ranch and similar communities, including HOA move-in rules and careful handling of downsizing moves." },
    ],
  },
  lewisville: {
    name: "Lewisville", state: "TX",
    metaTitle: "Lewisville Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Lewisville, TX. Local and long-distance moving in Lewisville and nearby cities. Free estimate — call (254) 435-5877.",
    headline: "Lewisville TX Movers — Local & Long-Distance Moving",
    intro: "One World Van Lines serves all of Lewisville with professional, transparent moving services. A quick trip from Carrollton — we know Lewisville neighborhoods inside and out.",
    body: [
      "Lewisville is a growing city at the north end of DFW, known for Lewisville Lake, a diverse dining scene, and family-friendly neighborhoods along the I-35E corridor.",
      "Our crews cover Lewisville's lakeside communities as well as the apartment corridor near Vista Ridge Mall, and we plan ahead for dock access on Lewisville Lake waterfront properties.",
      "ZIP codes served: 75019, 75029, 75056, 75057, 75067, 75077.",
    ],
    neighborhoods: [
      { name: "Lewisville Lake waterfront", note: "Dock and boat-storage items require extra planning — our crews come prepared." },
      { name: "Old Town Lewisville", note: "Established neighborhoods near the historic downtown area." },
    ],
    nearbyAreas: ["Carrollton", "Flower Mound", "Highland Village", "Coppell", "The Colony", "Denton"],
    services: ["Local Lewisville moves", "Lakeside area apartment moves", "Long-distance from Lewisville", "Office relocation"],
    zipCodes: ["75019", "75029", "75057", "75067"],
    faqs: [
      { q: "Do you move homes near Lewisville Lake?", a: "Yes — lakeside properties are a regular part of our Lewisville schedule. Our crews plan for narrower access roads and dock/boathouse storage items when needed." },
      { q: "How much does it cost to hire movers in Lewisville, TX?", a: "Lewisville move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move apartments near Vista Ridge Mall?", a: "Yes — apartment moves near Vista Ridge are a common job for us, and we coordinate parking and elevator access ahead of move day." },
      { q: "Do you move between Lewisville and Flower Mound or Carrollton?", a: "Yes — these neighboring cities are close together, so moves between them are short, common jobs for our crews." },
    ],
  },
  "flower-mound": {
    name: "Flower Mound", state: "TX",
    metaTitle: "Flower Mound Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Flower Mound, TX. Local and long-distance moving in all Flower Mound communities. Free estimate — call (254) 435-5877.",
    headline: "Flower Mound TX Moving Company — Trusted by Local Families",
    intro: "One World Van Lines serves Flower Mound with professional, white-glove service. One of DFW's most affluent suburbs, Flower Mound moves require experienced movers who handle high-value homes with care.",
    body: [
      "Flower Mound is consistently ranked among the best places to live in Texas, with large homes, highly regarded schools, and a strong sense of community along the FM 2499 corridor.",
      "Many Flower Mound properties sit on larger lots with mature trees, so our crews plan equipment and truck placement carefully for longer driveways and multi-story layouts.",
      "ZIP codes served: 75022, 75028.",
      "Flower Mound is only about 15 miles northwest of our Carrollton HQ via FM 3040 and I-35E, so crews frequently arrive within a half hour of leaving the warehouse."
    ],
    neighborhoods: [
      { name: "Lakeside DFW", note: "Newer mixed-use development with townhomes and apartments near FM 2499." },
      { name: "Wichita Park / Historic Flower Mound", note: "Established neighborhoods with mature trees and larger lots." },
    ],
    nearbyAreas: ["Lewisville", "Highland Village", "Coppell", "Grapevine", "Carrollton"],
    services: ["Local Flower Mound moves", "High-value home moves", "Long-distance from Flower Mound", "Full packing service"],
    zipCodes: ["75022", "75028"],
    faqs: [
      { q: "Do you handle high-value or estate home moves in Flower Mound?", a: "Yes — Flower Mound's larger custom homes are a regular part of our schedule. We bring extra padding, crating for art and fragile items, and an experienced crew sized to the home." },
      { q: "How much does it cost to hire movers in Flower Mound, TX?", a: "Flower Mound move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move between Flower Mound and Lewisville or Grapevine?", a: "Yes — these neighboring cities along FM 2499 are short, frequent moves for our crews." },
    ],
  },
  grapevine: {
    name: "Grapevine", state: "TX",
    metaTitle: "Grapevine Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Grapevine, TX. Near DFW Airport & Main Street. Free estimate — call (254) 435-5877.",
    headline: "Grapevine TX Moving Company — Near DFW Airport",
    intro: "One World Van Lines serves Grapevine with reliable, professional moving services. Near DFW International Airport with a charming historic district — we know every part of this city.",
    body: [
      "Grapevine's location near DFW Airport makes it a hub for corporate relocations. Its historic downtown and Lake Grapevine area attract families from across Texas.",
      "Our crews cover Grapevine's Main Street district, the wineries and event spaces near Lake Grapevine, and the newer apartment communities close to the airport, planning ahead for the tourist traffic that fills downtown on weekends.",
      "ZIP codes served: 76051, 76092.",
      "Our Carrollton headquarters sits about 15 miles east of Grapevine along SH-121, putting historic Main Street and the lake neighborhoods well inside our fastest-response zone."
    ],
    neighborhoods: [
      { name: "Historic Main Street", note: "Shops and older homes near downtown with narrow streets our crews plan for." },
      { name: "Lake Grapevine area", note: "Waterfront properties requiring dock and boat-storage planning." },
    ],
    nearbyAreas: ["Coppell", "Flower Mound", "Southlake", "Colleyville", "Irving"],
    services: ["Local Grapevine moves", "Corporate relocation near DFW Airport", "Historic district home moves", "Long-distance from Grapevine"],
    zipCodes: ["76051", "76092"],
    faqs: [
      { q: "Do you move corporate relocations near DFW Airport?", a: "Yes — Grapevine's proximity to DFW Airport means we regularly handle corporate transfers, including tight timelines and coordination with relocation companies." },
      { q: "How much does it cost to hire movers in Grapevine, TX?", a: "Grapevine move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Can you move around Main Street event weekends?", a: "Yes — we plan Grapevine moves around GrapeFest and other Main Street events so trucks and crews avoid the downtown tourist traffic." },
      { q: "Do you move waterfront homes near Lake Grapevine?", a: "Yes — we plan ahead for dock access and boat-storage items common at Lake Grapevine properties." },
    ],
  },
  southlake: {
    name: "Southlake", state: "TX",
    metaTitle: "Southlake Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Southlake, TX. High-value home moving near Southlake Town Square and beyond. Free estimate — call (254) 435-5877.",
    headline: "Southlake TX Moving Company — White-Glove Movers for Luxury Homes",
    intro: "One World Van Lines specializes in the high-value home moves that Southlake requires. With custom estates, luxury furnishings, and premium finishes throughout, every Southlake move demands our white-glove treatment.",
    body: [
      "Southlake is one of the wealthiest communities in North Texas, known for Carroll ISD schools and the Southlake Town Square. Our crew treats every home — and everything in it — with the care it deserves.",
      "Estate-sized lots, custom finishes, and gated entries are common throughout Southlake, so we bring a larger, experienced crew and extra padding and crating supplies as standard for every job here.",
      "ZIP codes served: 76092.",
      "Southlake is roughly a 20-mile run west of our Carrollton HQ via SH-114 through the DFW Airport corridor — a route our crews know down to the toll-gantry."
    ],
    neighborhoods: [
      { name: "Southlake Town Square", note: "Mixed-use district with luxury condos and shops — parking and access coordinated in advance." },
      { name: "Timarron / Carillon", note: "Gated estate communities with HOA move-in coordination." },
    ],
    nearbyAreas: ["Grapevine", "Colleyville", "Keller", "Trophy Club", "Westlake"],
    services: ["Luxury home moves in Southlake", "Estate moves with white-glove care", "Fine art and antique moving", "Long-distance from Southlake"],
    zipCodes: ["76092"],
    faqs: [
      { q: "Do you provide white-glove service for high-value homes?", a: "Yes — Southlake estate moves are a specialty. We bring crating for art and antiques, extra padding for fine furniture, and a crew experienced with custom homes and premium finishes." },
      { q: "How much does it cost to hire movers in Southlake, TX?", a: "Southlake move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you coordinate gated community access in Southlake?", a: "Yes — we coordinate gate codes, HOA move-in paperwork, and access windows in advance for Southlake's gated estate communities." },
    ],
  },
  "grand-prairie": {
    name: "Grand Prairie", state: "TX",
    metaTitle: "Grand Prairie Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Grand Prairie, TX. Local and long-distance moving throughout Grand Prairie. Free estimate — call (254) 435-5877.",
    headline: "Grand Prairie TX Moving Company — Dallas–Fort Worth Corridor",
    intro: "One World Van Lines serves all of Grand Prairie — from the entertainment district near South Grand Prairie to the growing residential neighborhoods throughout the city.",
    body: [
      "Grand Prairie, Texas stretches across the heart of the Dallas–Fort Worth metroplex, uniquely positioned between Dallas, Arlington, and Irving along I-30 and SH-161 (President George Bush Turnpike). This central location makes it one of the most connected cities in DFW.",
      "From the entertainment district near EpicCentral and Lone Star Park to the growing master-planned communities of far south Grand Prairie, our crews serve the entire city. We handle homes, apartments, and offices across ZIP codes 75050, 75051, 75052, and 75054.",
      "From Carrollton, Grand Prairie is about a 25-mile run down SH-161 (the Bush Turnpike's western leg) — a direct north-south corridor that keeps our arrival windows reliable."
    ],
    neighborhoods: [
      { name: "Central Grand Prairie", note: "Established neighborhoods near Main Street and SH-180 — older homes our crews navigate easily." },
      { name: "South Grand Prairie / Mansfield border", note: "Newer master-planned communities and large homes off SH-161." },
      { name: "EpicCentral / Entertainment District", note: "Apartments and condos near Epic and Lone Star Park — parking and access coordinated." },
      { name: "Dalworth / North Grand Prairie", note: "Near Irving and DFW Airport — convenient access routes." },
    ],
    nearbyAreas: ["Irving", "Arlington", "Mansfield", "Dallas", "Duncanville"],
    services: [
      "Local moves throughout Grand Prairie",
      "Grand Prairie to Arlington and Dallas moves",
      "Apartment and condo moves",
      "Long-distance moves from Grand Prairie nationwide",
      "Office and commercial relocation",
      "Full packing service",
    ],
    zipCodes: ["75050", "75051", "75052", "75054"],
    faqs: [
      { q: "How much do movers cost in Grand Prairie, TX?", a: "Grand Prairie move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees. Call (254) 435-5877 or get a quote online." },
      { q: "Do you move between Grand Prairie, Arlington, and Dallas?", a: "Yes — Grand Prairie sits right between Arlington and Dallas along I-30, so these are short same-day moves we handle constantly." },
    ],
  },
  austin: {
    name: "Austin", state: "TX",
    metaTitle: "Austin Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Austin, TX. Licensed Austin movers backed by a direct-carrier Texas moving company. Free estimate — call (254) 435-5877.",
    headline: "Austin Moving Company — Local & Long-Distance from DFW",
    intro: "One World Van Lines serves Greater Austin locally and handles the DFW-to-Austin corridor — one of the most common long-distance routes in Texas.",
    body: [
      "Austin is Texas's second-fastest-growing metro, and the DFW-to-Austin route is one of our busiest. Whether you're relocating for a tech job, moving your family to the Hill Country, or heading to Round Rock, we run this route on a regular schedule with dedicated trucks.",
      "We also handle local moves within Austin and Greater Austin — from South Congress condos to the Domain apartments to suburban homes in Cedar Park and Round Rock.",
      "Austin-area ZIP codes served: all of Travis, Williamson, and Hays counties.",
      "Austin is right around 200 miles from our Carrollton headquarters — a straight I-35 run our long-distance crews make weekly, usually a 3 to 3.5 hour drive, so DFW-to-Austin moves are often loaded and delivered the same day."
    ],
    neighborhoods: [
      { name: "South Congress (SoCo)", note: "Trendy neighborhood with parking-limited streets — we manage the logistics." },
      { name: "The Domain / North Austin", note: "Tech company hub with high-rise apartments and frequent corporate relocations." },
      { name: "Downtown Austin", note: "High-rises and condos near Congress Ave — elevator and COI coordination included." },
      { name: "East Austin", note: "Converted industrial spaces and bungalows — narrow alleys and street parking we plan for in advance." },
      { name: "Zilker / Barton Hills", note: "Hilly terrain with narrow roads — our drivers know the routes." },
      { name: "Mueller", note: "Urban neighborhood with tight parking and elevator-required buildings." },
    ],
    nearbyAreas: ["Round Rock", "Cedar Park", "Pflugerville", "Georgetown", "Kyle", "Buda", "Leander"],
    services: ["DFW-to-Austin long-distance moves (dedicated truck, no shared loads)", "Local Austin moves", "Austin apartment and condo moves", "Domain and North Austin moves", "South Austin and SoCo moves", "Corporate relocation to Austin", "Piano and specialty item moving in Austin"],
    faqs: [
      { q: "Do you move from Dallas to Austin?", a: "Yes — the DFW-to-Austin route is one of our most common. We use dedicated trucks (no shared loads) with GPS tracking and guaranteed delivery windows. Call (254) 435-5877." },
      { q: "How long does a Dallas to Austin move take?", a: "The DFW-to-Austin move is typically a 1-day move. Our crew loads in DFW in the morning and delivers to Austin the same day in most cases." },
    ],
  },
  "round-rock": {
    name: "Round Rock", state: "TX",
    metaTitle: "Round Rock Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Round Rock, TX. Local and long-distance moving in Round Rock and Greater Austin. Free estimate — call (254) 435-5877.",
    headline: "Round Rock TX Moving Company — Greater Austin Movers",
    intro: "One World Van Lines serves Round Rock as part of our Greater Austin coverage. Whether you're moving locally in Round Rock or heading to DFW or beyond, our crews are ready.",
    body: [
      "Round Rock is one of the fastest-growing cities in Texas, home to Dell Technologies' global headquarters and a growing tech and healthcare sector. Employee and family relocations happen year-round, and new subdivisions continue to expand the city along I-35 and SH-45.",
      "Whether you're relocating for a corporate transfer, buying your first home in a new subdivision, or moving into an apartment near the Round Rock Premium Outlets, our crews handle the details — including coordinating with HOAs and apartment management for move-in windows.",
      "Round Rock ZIP codes served: 78664, 78665, 78681.",
      "Round Rock sits about 180 miles down I-35 from our Carrollton HQ — roughly a 3-hour drive our DFW-Austin corridor crews cover on a weekly rotation."
    ],
    neighborhoods: [
      { name: "Teravista", note: "Master-planned golf community with HOA coordination for gated access." },
      { name: "Old Town Round Rock", note: "Established homes near the historic downtown with older street layouts our crews plan around." },
      { name: "University Park", note: "Newer subdivisions near Round Rock Premium Outlets, popular with relocating families." },
    ],
    nearbyAreas: ["Cedar Park", "Pflugerville", "Georgetown", "Austin", "Leander"],
    services: ["Local Round Rock moves", "DFW-to-Round Rock long-distance moves", "Corporate relocation (Dell, tech companies)", "Apartment and new construction moves"],
    zipCodes: ["78664", "78665", "78681"],
    faqs: [
      { q: "Do you handle corporate relocations to Round Rock for Dell employees?", a: "Yes — Round Rock corporate relocations are common for us given the Dell headquarters and surrounding tech employers. We coordinate directly with relocation companies when needed." },
      { q: "How much does it cost to hire movers in Round Rock, TX?", a: "Round Rock move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
    ],
  },
  "cedar-park": {
    name: "Cedar Park", state: "TX",
    metaTitle: "Cedar Park Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Cedar Park, TX. Local and long-distance moving throughout Cedar Park. Free estimate — call (254) 435-5877.",
    headline: "Cedar Park TX Moving Company — Northwest Austin Movers",
    intro: "One World Van Lines serves Cedar Park and the entire northwest Austin corridor. One of the fastest-growing suburbs in the country, Cedar Park sees constant moving activity.",
    body: [
      "Cedar Park, Texas is one of the fastest-growing suburbs in the country, located in southern Williamson County along US-183 and the 183A Toll Road northwest of Austin. Its top-rated Leander ISD schools, family neighborhoods, and proximity to Austin's tech corridor make it a magnet for relocating families.",
      "Cedar Park's rapid growth has brought thousands of new homes and apartment communities. We handle new construction move-ins, local moves within Cedar Park, and long-distance moves to DFW and beyond. We serve ZIP codes 78613 and 78630.",
      "Cedar Park is roughly a 3-hour, 190-mile run from our Carrollton headquarters via I-35 and the 183A toll road — a route our Austin-corridor crews drive week in, week out."
    ],
    neighborhoods: [
      { name: "Cypress Creek", note: "Established neighborhoods near US-183 with larger homes." },
      { name: "Buttercup Creek", note: "Family community with mature trees and HOA move-in coordination." },
      { name: "Twin Creeks", note: "Master-planned golf community — we handle gated-access logistics." },
      { name: "Bell Boulevard corridor", note: "Newer apartments and townhomes near the 183A Toll Road." },
    ],
    nearbyAreas: ["Leander", "Round Rock", "Austin", "Georgetown", "Pflugerville"],
    services: [
      "Local moves within Cedar Park and the northwest Austin corridor",
      "New construction and master-planned community move-ins",
      "Cedar Park to Austin and Round Rock moves",
      "DFW-to-Cedar Park long-distance moves (dedicated truck)",
      "Apartment community moves",
      "Full packing service",
    ],
    zipCodes: ["78613", "78630"],
    faqs: [
      { q: "Do you move from Dallas to Cedar Park?", a: "Yes — the DFW-to-Cedar Park route is one of our regular long-distance runs. We use dedicated trucks (no shared loads) with guaranteed delivery windows. Call (254) 435-5877." },
      { q: "How much do movers cost in Cedar Park, TX?", a: "Cedar Park move costs vary by crew size, hours worked, and home size. We give free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
    ],
  },
  pflugerville: {
    name: "Pflugerville", state: "TX",
    metaTitle: "Pflugerville Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Pflugerville, TX. Local and long-distance moving in Pflugerville and Greater Austin. Free estimate — call (254) 435-5877.",
    headline: "Pflugerville TX Moving Company — Northeast Austin Suburb Movers",
    intro: "One World Van Lines serves Pflugerville with professional moving services. Convenient location northeast of Austin with growing master-planned communities.",
    body: [
      "Pflugerville, Texas sits just northeast of Austin in Travis County, along SH-130 and I-35, offering easy access to downtown Austin, Round Rock, and the broader tech corridor. Affordable homes, excellent schools, and Lake Pflugerville have made it one of Central Texas's fastest-growing suburbs.",
      "Pflugerville has grown dramatically in recent years, attracting families and tech workers. We handle new subdivision move-ins, local moves within Pflugerville, apartment relocations, and long-distance moves to and from DFW. We serve ZIP codes 78660 and 78691.",
      "From our Carrollton HQ, Pflugerville is about 185 miles straight down I-35 — close enough to Austin's north side that we frequently pair Pflugerville deliveries with Round Rock and Georgetown runs."
    ],
    neighborhoods: [
      { name: "Falcon Pointe", note: "Large master-planned community east of SH-130 — HOA and gated-access coordination." },
      { name: "Blackhawk", note: "Family neighborhood with newer homes and amenity centers." },
      { name: "Lake Pflugerville area", note: "Growing developments near the lake with larger lots." },
      { name: "Old Town Pflugerville", note: "Established neighborhoods near Main Street our crews know well." },
    ],
    nearbyAreas: ["Round Rock", "Austin", "Cedar Park", "Georgetown", "Hutto"],
    services: [
      "Local moves throughout Pflugerville",
      "Pflugerville to Austin and Round Rock moves",
      "New subdivision and master-planned community move-ins",
      "Apartment and condo moves",
      "DFW-to-Pflugerville long-distance moves (dedicated truck)",
      "Full packing service",
    ],
    zipCodes: ["78660", "78691"],
    faqs: [
      { q: "How much do movers cost in Pflugerville, TX?", a: "Pflugerville move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees. Call (254) 435-5877 or get a quote online." },
      { q: "Do you move from Dallas to Pflugerville?", a: "Yes — we run the DFW-to-Pflugerville route regularly using dedicated trucks (no shared loads) with guaranteed delivery windows." },
      { q: "Do you handle moves near Lake Pflugerville?", a: "Yes — the neighborhoods growing up around Lake Pflugerville are a regular part of our schedule, and we plan ahead for the larger lots common in that area." },
    ],
  },
  georgetown: {
    name: "Georgetown", state: "TX",
    metaTitle: "Georgetown Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Georgetown, TX. Historic square & Sun City. Free estimate — call (254) 435-5877.",
    headline: "Georgetown TX Moving Company — Historic Square to Sun City",
    intro: "One World Van Lines serves all of Georgetown — from the historic courthouse square to Sun City Texas and the growing northern communities near I-35.",
    body: [
      "Georgetown is consistently ranked among the fastest-growing cities in the US. Its mix of historic homes around the courthouse square, the Sun City Texas active-adult community, and new subdivisions near I-35 keeps our crews busy year-round.",
      "Sun City moves have their own logistics — many residents are downsizing from larger homes, so we offer careful packing and coordination with the community's move-in scheduling and golf-cart-path access rules. In the newer neighborhoods north of downtown, we handle full-service moves for growing families relocating from DFW, Austin, and out of state.",
      "Georgetown ZIP codes served: 78626, 78628, 78633.",
      "Georgetown is the first Greater Austin city our trucks reach coming down I-35 — about 170 miles and 2.5 to 3 hours from our Carrollton headquarters."
    ],
    neighborhoods: [
      { name: "Historic Downtown Square", note: "Victorian-era homes near the courthouse square — narrow streets our crews navigate carefully." },
      { name: "Sun City Texas", note: "Active-adult retirement community — downsizing moves and golf-cart-path access coordinated in advance." },
      { name: "Wolf Ranch / Rivery", note: "Newer master-planned neighborhoods and apartments near I-35." },
    ],
    nearbyAreas: ["Round Rock", "Cedar Park", "Leander", "Austin", "Jarrell"],
    services: ["Local Georgetown moves", "Sun City retirement moves", "New build move-ins", "DFW-to-Georgetown long-distance"],
    zipCodes: ["78626", "78628", "78633"],
    faqs: [
      { q: "Do you handle downsizing moves for Sun City residents?", a: "Yes — we regularly help Sun City Texas residents downsize, offering careful packing, donation/removal coordination, and scheduling that respects the community's access rules." },
      { q: "How much does it cost to hire movers in Georgetown, TX?", a: "Georgetown move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
    ],
  },
  kyle: {
    name: "Kyle", state: "TX",
    metaTitle: "Kyle Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Kyle, TX. Local and long-distance moving in Kyle and all of Hays County. Free estimate — call (254) 435-5877.",
    headline: "Kyle TX Moving Company — South Austin Suburb Movers",
    intro: "One World Van Lines serves Kyle and the entire south Austin corridor. Rapid growth south of Austin along I-35 makes Kyle one of our busiest Greater Austin destinations.",
    body: [
      "Kyle has grown from a small town to one of Texas's fastest-growing cities. New subdivisions and apartment communities along I-35 attract buyers from across the state looking for more affordable homes within commuting distance of Austin.",
      "Our crews handle new-construction move-ins throughout Kyle's rapidly expanding neighborhoods, along with local moves for families upgrading within the city and long-distance moves for those relocating from DFW or out of state.",
      "Kyle ZIP codes served: 78640.",
      "Kyle sits about 220 miles from our Carrollton HQ, a straight I-35 run past Austin — our crews often schedule Kyle and Buda deliveries together on the same southbound trip."
    ],
    neighborhoods: [
      { name: "Plum Creek", note: "Large master-planned community with HOA coordination and golf-cart paths." },
      { name: "Historic Downtown Kyle", note: "Established homes near Main Street with older layouts our crews know well." },
      { name: "Six Creeks / Amberley", note: "Newer subdivisions with new-construction move-in coordination." },
    ],
    nearbyAreas: ["Buda", "Austin", "San Marcos", "Wimberley", "Hays"],
    services: ["Local Kyle moves", "New subdivision move-ins", "DFW-to-Kyle long-distance", "Apartment moves"],
    zipCodes: ["78640"],
    faqs: [
      { q: "Do you move new-construction homes in Kyle?", a: "Yes — new-construction move-ins are one of the most common jobs we handle in Kyle, and we coordinate closing and builder walk-through timing to keep your move-in day on schedule." },
      { q: "How much does it cost to hire movers in Kyle, TX?", a: "Kyle move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move between Kyle and nearby Buda or San Marcos?", a: "Yes — these are short, common moves for us given how close the three I-35 communities are to each other." },
    ],
  },
  buda: {
    name: "Buda", state: "TX",
    metaTitle: "Buda Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Buda, TX. Local and long-distance moving in Buda and Hays County. Free estimate — call (254) 435-5877.",
    headline: "Buda TX Moving Company — Hays County Movers",
    intro: "One World Van Lines serves Buda and all of Hays County. Just south of Austin on I-35, Buda has become one of the fastest-growing communities in Central Texas.",
    body: [
      "Buda's small-town feel and proximity to Austin make it a popular destination for families relocating from across Texas. Its historic downtown sits just off I-35, with new subdivisions expanding steadily to the east and west.",
      "We handle new-home move-ins throughout Buda's growing neighborhoods, local moves for residents upgrading within the city, and long-distance moves for families arriving from DFW, Austin, or out of state.",
      "Buda ZIP codes served: 78610.",
      "From Carrollton, Buda is roughly a 215-mile, 3.5-hour run down I-35 — our long-distance crews pass through weekly on the Austin-San Antonio corridor."
    ],
    neighborhoods: [
      { name: "Historic Downtown Buda", note: "Established homes near Main Street with charming older layouts." },
      { name: "Sunfield", note: "Large master-planned community east of I-35 with HOA move-in coordination." },
      { name: "Whispering Hollow / Cabela's corridor", note: "Newer subdivisions with new-construction move-ins." },
    ],
    nearbyAreas: ["Kyle", "Austin", "San Marcos", "Wimberley"],
    services: ["Local Buda moves", "DFW-to-Buda long-distance", "New home move-ins", "Apartment moves"],
    zipCodes: ["78610"],
    faqs: [
      { q: "Do you move families relocating from DFW to Buda?", a: "Yes — the DFW-to-Buda route is a regular long-distance run for us, using dedicated trucks with guaranteed delivery windows." },
      { q: "How much does it cost to hire movers in Buda, TX?", a: "Buda move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you handle move-ins at Sunfield or other Buda subdivisions?", a: "Yes — Sunfield and Buda's other master-planned communities are a regular part of our schedule, and we coordinate HOA move-in rules ahead of time." },
    ],
  },
  leander: {
    name: "Leander", state: "TX",
    metaTitle: "Leander Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Leander, TX. Local and long-distance moving throughout Leander and northwest Austin. Free estimate — call (254) 435-5877.",
    headline: "Leander TX Moving Company — Northwest Austin Growth Corridor",
    intro: "One World Van Lines serves Leander and the northwest Austin growth corridor. One of the fastest-growing cities in Texas, Leander sees constant moving demand from new residents.",
    body: [
      "Leander's booming residential development along the Toll 183A corridor has made it a major destination for families relocating from DFW and beyond. The city has added thousands of new homes over the past decade, along with Capital MetroRail service connecting to downtown Austin.",
      "Our crews handle new-construction move-ins throughout Leander's expanding subdivisions, local moves within the city, and long-distance moves for families arriving from DFW or out of state.",
      "Leander ZIP codes served: 78641, 78645.",
      "Leander is about 195 miles from our Carrollton headquarters via I-35 and the 183A corridor — roughly a 3-hour drive our Austin-area crews make on a regular rotation."
    ],
    neighborhoods: [
      { name: "Crystal Falls", note: "Master-planned golf community with HOA and gated-access coordination." },
      { name: "Old Town Leander", note: "Established neighborhoods near the MetroRail station." },
      { name: "Bryson / Travisso", note: "Newer master-planned subdivisions with new-construction move-in coordination." },
    ],
    nearbyAreas: ["Cedar Park", "Round Rock", "Georgetown", "Austin"],
    services: ["Local Leander moves", "DFW-to-Leander long-distance", "New construction move-ins", "Apartment moves"],
    zipCodes: ["78641", "78645"],
    faqs: [
      { q: "Do you move new-construction homes in Leander?", a: "Yes — Leander's rapid new-home growth means new-construction move-ins are a regular part of our schedule, and we coordinate around builder closing timelines." },
      { q: "How much does it cost to hire movers in Leander, TX?", a: "Leander move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move families near the Capital MetroRail stations?", a: "Yes — Old Town Leander and the areas around the MetroRail stations are a regular part of our schedule, and we plan around parking and access near the rail corridor." },
    ],
  },
  euless: {
    name: "Euless", state: "TX",
    metaTitle: "Euless Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Euless, TX. Serving Euless and the HEB area near DFW Airport. Free estimate — call (254) 435-5877.",
    headline: "Euless TX Moving Company — HEB & DFW Airport Area Movers",
    intro: "One World Van Lines serves Euless and the Hurst-Euless-Bedford (HEB) area, right next to DFW International Airport. We handle apartment, condo, and family moves throughout this busy mid-cities corridor.",
    body: [
      "Euless sits at the center of the Metroplex near DFW Airport, making it a hub for relocating professionals and families. Our crews know the apartment communities and neighborhoods throughout the HEB area.",
      "From quick local moves to long-distance relocations, we're licensed, insured, and upfront about pricing — no hidden fees. Because Euless borders the airport, we regularly coordinate around flight-crew and corporate-transfer schedules, and we know the fastest routes between the HEB cities and DFW Airport terminals.",
      "Euless is about a 20-mile run from our Carrollton HQ via SH-121 through the airport corridor — usually a 30-minute dispatch, which matters when your building's elevator window is booked to the hour."
    ],
    neighborhoods: [
      { name: "Glade Parks area", note: "Newer apartments and retail-adjacent housing with tight parking our crews manage." },
      { name: "Central Euless", note: "Established single-family neighborhoods near Euless Park." },
    ],
    nearbyAreas: ["Hurst", "Bedford", "Grapevine", "Irving", "Colleyville", "North Richland Hills"],
    services: ["Local Euless moves", "Apartment and condo moves", "DFW Airport area relocations", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["76039", "76040"],
    faqs: [
      { q: "How much do movers cost in Euless?", a: "Euless move costs vary by crew size, hours, and home size. We provide free itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you handle moves for airline crews or DFW Airport employees?", a: "Yes — we regularly work with airport-area professionals and can accommodate irregular schedules and short-notice bookings when possible." },
      { q: "Do you move between Euless and other HEB cities?", a: "Yes — Euless-to-Hurst and Euless-to-Bedford moves are short trips within the Mid-Cities, and we can often accommodate same-week or same-day scheduling." },
    ],
  },
  bedford: {
    name: "Bedford", state: "TX",
    metaTitle: "Bedford Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Bedford, TX. Serving Bedford and the HEB area with local and long-distance moves. Free estimate — call (254) 435-5877.",
    headline: "Bedford TX Moving Company — HEB Area Movers",
    intro: "One World Van Lines serves Bedford and the Hurst-Euless-Bedford area in the heart of the Mid-Cities. We handle family homes, apartments, and offices throughout this established Tarrant County community.",
    body: [
      "Bedford's central location between Dallas and Fort Worth makes it convenient for families and professionals across the Metroplex. Our crews cover every neighborhood in the HEB area, from starter homes near Central Drive to larger properties toward the Bedford/Euless border.",
      "Local move or long-distance relocation, we show up on time, protect your belongings, and quote transparent pricing with no hidden fees. Many Bedford moves are short trips within the Mid-Cities, so we can often accommodate same-week or same-day scheduling.",
      "From Carrollton, our crews reach Bedford in about 30 minutes via SH-121 and SH-183 — a Mid-Cities run we make weekly for both apartment and single-family moves."
    ],
    neighborhoods: [
      { name: "Central Bedford", note: "Established single-family neighborhoods near Bedford's civic core." },
      { name: "Harwood Road corridor", note: "Mix of apartments and townhomes with straightforward parking access." },
    ],
    nearbyAreas: ["Hurst", "Euless", "Colleyville", "North Richland Hills", "Grapevine", "Arlington"],
    services: ["Local Bedford moves", "Apartment and condo moves", "Office and commercial relocation", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["76021", "76022"],
    faqs: [
      { q: "How much does it cost to move in Bedford?", a: "Bedford move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Can you move me between Bedford and other HEB cities same-day?", a: "Often, yes — Bedford-to-Hurst or Bedford-to-Euless moves are short trips, so same-day service is available depending on crew availability. Call (254) 435-5877 to check." },
      { q: "Do you move furniture and boxes for Bedford apartment residents?", a: "Yes — apartment moves along the Harwood Road corridor are a regular part of our schedule, and we coordinate parking and unit access ahead of time." },
    ],
  },
  mansfield: {
    name: "Mansfield", state: "TX",
    metaTitle: "Mansfield Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Mansfield, TX. Serving Mansfield and south Tarrant County. Free estimate — call (254) 435-5877.",
    headline: "Mansfield TX Moving Company — South Metroplex Movers",
    intro: "One World Van Lines serves Mansfield and the fast-growing southern edge of the Metroplex. From new master-planned neighborhoods to established family homes, our crews handle every move with care.",
    body: [
      "Mansfield has grown rapidly thanks to its highly regarded schools and family-friendly neighborhoods. Our crews coordinate HOA move-in rules and gated community access ahead of time, and we're familiar with the newer subdivisions expanding along US-287.",
      "Whether you're moving within Mansfield, to another DFW city, or out of state, we're licensed, insured, and transparent on pricing. Larger lots and two-story homes are common in Mansfield, so we typically size crews accordingly to keep move day efficient.",
      "Mansfield is one of our longer DFW runs — roughly 40 miles from our Carrollton headquarters via SH-360 and US-287 — so we build the drive time into your estimate up front rather than surprising you on move day."
    ],
    neighborhoods: [
      { name: "Walnut Creek", note: "Established master-planned neighborhood with HOA move-in coordination." },
      { name: "Historic Downtown Mansfield", note: "Older homes near Main Street with narrower streets our crews plan for." },
    ],
    nearbyAreas: ["Arlington", "Grand Prairie", "Cedar Hill", "Midlothian", "Burleson", "Fort Worth"],
    services: ["Local Mansfield moves", "New construction and HOA move-ins", "Family and estate home moves", "Long-distance moves", "Full packing and unpacking", "Piano and specialty item moving"],
    zipCodes: ["76063"],
    faqs: [
      { q: "How much do movers cost in Mansfield?", a: "Mansfield move costs vary by crew size, hours, and home size. We provide free itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you handle moves into Mansfield's newer master-planned communities?", a: "Yes — we coordinate HOA move-in rules and gate access for Mansfield's newer communities so your move-in day goes smoothly." },
      { q: "Do you move between Mansfield and Arlington or Grand Prairie?", a: "Yes — these are short, frequent moves for us given how close Mansfield sits to the rest of the southern Metroplex." },
    ],
  },
  coppell: {
    name: "Coppell", state: "TX",
    metaTitle: "Coppell Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Coppell, TX. Serving Coppell near DFW Airport with local and long-distance moves. Free estimate — call (254) 435-5877.",
    headline: "Coppell TX Moving Company — DFW Airport Area Movers",
    intro: "One World Van Lines serves Coppell, one of DFW's most desirable suburbs right beside DFW International Airport. From established family neighborhoods to executive homes, our crews handle high-value moves with white-glove care.",
    body: [
      "Coppell is known for its excellent schools, tree-lined neighborhoods, and quick airport access — a top choice for relocating executives and families. We coordinate HOA rules and gate access in advance, and many of our Coppell jobs involve larger homes with fine furniture that need extra padding and care.",
      "Local move or long-distance relocation, our crews are licensed, insured, and transparent on pricing with no hidden fees. Coppell's proximity to DFW Airport also makes it a common destination for corporate relocations moving in from out of state.",
      "Coppell is practically next door — about 8 miles west of our Carrollton headquarters via Belt Line Road or SH-121, making it one of the very fastest response areas we serve."
    ],
    neighborhoods: [
      { name: "Old Coppell", note: "Established neighborhoods near Bethel Road with mature trees and larger lots." },
      { name: "Riverchase / Villages of Coppell", note: "Newer subdivisions with HOA move-in coordination." },
    ],
    nearbyAreas: ["Irving", "Carrollton", "Lewisville", "Grapevine", "Flower Mound", "Las Colinas"],
    services: ["Local Coppell moves", "Executive and estate home moves", "White-glove furniture handling", "DFW Airport area relocations", "Long-distance moves", "Full packing and unpacking"],
    zipCodes: ["75019"],
    faqs: [
      { q: "Do you serve executive relocations in Coppell?", a: "Yes. We handle corporate and executive relocations throughout Coppell with white-glove care, full packing services, and coordination of HOA and gated community access." },
      { q: "How much does it cost to hire movers in Coppell, TX?", a: "Coppell move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
      { q: "Do you move families arriving in Coppell from out of state?", a: "Yes — Coppell's DFW Airport proximity makes it a common landing spot for out-of-state relocations, and we coordinate delivery windows around closing and move-in dates." },
    ],
  },
  addison: {
    name: "Addison", state: "TX",
    metaTitle: "Addison Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Addison, TX. Serving Addison's apartments, condos and businesses in north Dallas. Free estimate — call (254) 435-5877.",
    headline: "Addison TX Moving Company — North Dallas Movers",
    intro: "One World Van Lines serves Addison, the dense, vibrant town in north Dallas known for its restaurants, apartments, and corporate offices. Just minutes from our Carrollton HQ, Addison is one of our fastest-response areas.",
    body: [
      "Addison packs apartments, high-rise condos, and corporate campuses into a compact area, which means tight parking, elevator coordination, and busy move-in schedules. Our crews handle it all daily.",
      "Whether it's an apartment move near Addison Circle, a condo, or an office relocation, we're licensed, insured, and transparent on pricing — and we respond fast.",
      "Addison's restaurant row along Belt Line Road and the corporate offices near the Dallas North Tollway mean many of our jobs here are evening and weekend moves scheduled around work hours.",
    ],
    neighborhoods: [
      { name: "Addison Circle", note: "Dense mixed-use apartments and condos — elevator and loading-dock scheduling handled." },
      { name: "Belt Line Road corridor", note: "Restaurants and offices alongside apartment communities with tight parking." },
    ],
    nearbyAreas: ["Carrollton", "Farmers Branch", "Dallas", "Plano", "Richardson", "Coppell"],
    services: ["Local Addison moves", "Apartment and high-rise condo moves (elevator/COI coordination)", "Office and commercial relocation", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["75001"],
    faqs: [
      { q: "Do you move apartments and high-rises in Addison?", a: "Yes — apartment and high-rise condo moves are a specialty in Addison. We handle elevator reservations, COI paperwork, and tight parking coordination as part of every move." },
      { q: "How fast can you move me in Addison?", a: "Addison is minutes from our Carrollton headquarters, so we offer some of our fastest response times — often same-day or next-day depending on availability. Call (254) 435-5877." },
      { q: "Do you move offices near the Dallas North Tollway?", a: "Yes — Addison's office corridor along the Tollway is a regular part of our commercial moving schedule, and we work evenings and weekends to avoid business disruption." },
    ],
  },
  "farmers-branch": {
    name: "Farmers Branch", state: "TX",
    metaTitle: "Farmers Branch Movers, TX | One World Van Lines",
    metaDesc: "Movers in Farmers Branch, TX — about 3 miles from our Carrollton HQ. Homes, apartments at Mercer Crossing, and offices. Licensed & insured. Call (254) 435-5877.",
    headline: "Farmers Branch TX Movers — Right Next Door to Our Carrollton HQ",
    intro: "Farmers Branch borders Carrollton to the south, and our headquarters on Belt Line Road is about 3 miles from most of the city. That makes Farmers Branch one of the quickest places in DFW for us to get a crew and truck to your door.",
    body: [
      "Farmers Branch mixes established single-family streets from the 1950s and '60s with newer apartment and townhome communities, plus a large office and light-industrial base along I-35E and LBJ Freeway (I-635). Older homes often have narrow driveways and mature trees over the street, so we plan truck placement before move day instead of figuring it out at the curb.",
      "The newer side of the city — Mercer Crossing and the apartment communities near I-35E — is mostly elevator buildings and gated garages. We handle the elevator reservation and certificate of insurance (COI) for your leasing office, and size the truck so it can actually reach the loading area.",
      "Because the drive from our yard is so short, travel time on a Farmers Branch local move is minimal, and short-notice and same-day moves are more realistic here than almost anywhere else we serve.",
    ],
    neighborhoods: [
      { name: "Central Farmers Branch", note: "Mid-century ranch homes on tree-lined streets — tight driveways and low branches planned for in advance." },
      { name: "Mercer Crossing", note: "Newer apartments and townhomes off I-35E — elevator reservations and COI paperwork handled." },
      { name: "Valwood / I-35E business corridor", note: "Offices, showrooms and warehouses — after-hours commercial moves available." },
    ],
    nearbyAreas: ["Carrollton", "Addison", "Dallas", "Coppell", "Irving", "Richardson"],
    services: ["Local Farmers Branch moves", "Apartment and townhome moves (elevator/COI coordination)", "Office and commercial relocation", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["75234", "75244"],
    faqs: [
      { q: "How quickly can you get to Farmers Branch?", a: "Our Carrollton headquarters is about 3 miles from most of Farmers Branch, so travel time is short and same-day or next-day moves are often possible. Call (254) 435-5877 to check today's schedule." },
      { q: "Do you move apartments at Mercer Crossing?", a: "Yes. We coordinate elevator reservations and send a certificate of insurance to your leasing office before move day." },
      { q: "How much do movers cost in Farmers Branch?", a: "Local moves are billed by crew size and hours with a 3-hour minimum, plus a 10% fuel/travel charge. Our moving calculator shows current rates and a price range for your home in about two minutes." },
    ],
  },
  "the-colony": {
    name: "The Colony", state: "TX",
    metaTitle: "The Colony Movers, TX | One World Van Lines",
    metaDesc: "Movers in The Colony, TX — lakefront homes, Austin Ranch apartments and Grandscape-area moves. About 12 miles from our Carrollton HQ. Call (254) 435-5877.",
    headline: "The Colony TX Moving Company — Lewisville Lake to Grandscape",
    intro: "The Colony sits on the east shore of Lewisville Lake, about 12 miles north of our Carrollton headquarters via SH-121. We move families into its lakeside neighborhoods, renters in and out of the Austin Ranch apartments, and businesses around the fast-growing Grandscape district.",
    body: [
      "Much of The Colony was built as starter homes in the 1970s and '80s, and many of those houses have since been expanded or remodeled — so two homes on the same street can need very different crew sizes. We confirm square footage, stairs, and anything heavy (gym equipment, safes, pianos) before quoting so the right crew shows up.",
      "On the lake side, Stewart Peninsula and the streets near the shoreline have larger homes and longer driveways. In Austin Ranch, it's apartment logistics: reserved elevators, garage clearance, and leasing-office COI requirements, which we take care of for you.",
      "The Colony's location between SH-121 and the Dallas North Tollway makes it a common stepping stone for families moving up to Frisco, Little Elm, and Prosper — we do a lot of short hops between these cities, and they're simple to schedule.",
    ],
    neighborhoods: [
      { name: "Stewart Peninsula", note: "Golf-course and lakefront homes — longer carries and larger furniture planned for." },
      { name: "Austin Ranch", note: "Large apartment communities — elevator reservations and COIs handled." },
      { name: "Original Colony neighborhoods", note: "Remodeled 1970s–80s homes; we confirm size and stairs before quoting." },
    ],
    nearbyAreas: ["Frisco", "Little Elm", "Lewisville", "Carrollton", "Plano", "Prosper"],
    services: ["Local moves in The Colony", "Apartment moves in Austin Ranch (elevator/COI coordination)", "Lakefront home moves", "Long-distance moves", "Full packing and unpacking", "Piano and specialty item moving"],
    zipCodes: ["75056"],
    faqs: [
      { q: "Do you move apartments in Austin Ranch?", a: "Yes. We schedule around your building's elevator and garage rules and send the certificate of insurance your leasing office requires." },
      { q: "How far is The Colony from your headquarters?", a: "About 12 miles via SH-121, so travel time on a local move is short." },
      { q: "Can you move us from The Colony to Frisco or Prosper?", a: "Yes — moves between The Colony, Frisco, Little Elm and Prosper are some of the most common local jobs we do. They're billed hourly like any local move; the calculator gives you a range in about two minutes." },
    ],
  },
  "little-elm": {
    name: "Little Elm", state: "TX",
    metaTitle: "Little Elm Movers, TX | One World Van Lines",
    metaDesc: "Movers in Little Elm, TX — Union Park, lakefront homes and new builds off US-380 and FM 423. Licensed & insured local and long-distance moves. Call (254) 435-5877.",
    headline: "Little Elm TX Moving Company — Lakeside Homes and New Builds",
    intro: "Little Elm has grown from a small lake town into one of Denton County's busiest suburbs, with new master-planned communities going up along FM 423 and US-380. We move families into new construction, between lakeside homes, and out of the area when it's time to relocate.",
    body: [
      "A lot of our Little Elm work is new-build closings. Builders' final walkthroughs and closing dates move around, so we keep scheduling flexible and can hold your belongings in climate-controlled storage if the house isn't ready on the day your lease ends.",
      "New subdivisions come with HOA move-in rules — truck size limits, parking on one side of the street, set hours. Send us your HOA's rules and we'll plan around them. In older lakeside neighborhoods, narrow streets and sloped driveways are more common, so we plan truck placement ahead of time.",
      "Little Elm is about 18 miles from our Carrollton headquarters by way of SH-121 and FM 423. For long-distance moves, US-380 and the Dallas North Tollway put us on the highway quickly in either direction.",
    ],
    neighborhoods: [
      { name: "Union Park", note: "Master-planned community with new construction — HOA move-in rules handled." },
      { name: "Lakefront neighborhoods", note: "Older lakeside homes with narrow streets and sloped driveways — truck placement planned in advance." },
      { name: "Paloma Creek area", note: "Large family-home subdivisions along US-380." },
    ],
    nearbyAreas: ["The Colony", "Frisco", "Prosper", "Denton", "Lewisville", "Flower Mound"],
    services: ["Local Little Elm moves", "New-construction move-ins", "Moving with short-term storage", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["75068"],
    faqs: [
      { q: "What if my new build in Little Elm isn't ready on time?", a: "We can load your home, hold everything in climate-controlled storage, and deliver when you close. One company and one inventory, so nothing gets handled more than it needs to." },
      { q: "Do you follow HOA move-in rules?", a: "Yes. Send us your HOA's rules on truck size, parking and hours and we'll plan the move around them." },
      { q: "How much does a local move in Little Elm cost?", a: "Local moves are billed by crew size and hours with a 3-hour minimum, plus a 10% fuel/travel charge. Use our calculator for a price range based on your home size." },
    ],
  },
  prosper: {
    name: "Prosper", state: "TX",
    metaTitle: "Prosper Movers, TX | One World Van Lines",
    metaDesc: "Movers in Prosper, TX — new construction in Windsong Ranch, Star Trail and beyond. Large-home moves, packing and storage. Licensed & insured. Call (254) 435-5877.",
    headline: "Prosper TX Moving Company — Large Homes and New Construction",
    intro: "Prosper is one of the fastest-growing towns in North Texas, and most moves here are into large, newly built homes. We handle full-service moves into communities like Windsong Ranch and Star Trail, with the crew size, packing, and furniture protection that bigger homes need.",
    body: [
      "Bigger homes mean more inventory, more furniture to take apart and put back together, and longer carries from the truck to upstairs bedrooms. For 4- and 5-bedroom homes we usually recommend a 4-mover crew — the higher hourly rate is often offset by finishing several hours sooner.",
      "New-construction move-ins come with their own details: fresh floors and paint to protect, builder punch-list crews still on site, and HOA rules about trucks and parking. We lay floor runners and pad door frames, and schedule around your builder and HOA so the move doesn't collide with final touch-ups.",
      "Prosper is about 25 miles north of our Carrollton headquarters via the Dallas North Tollway. Many of our Prosper customers are relocating from out of state for work, and we handle the long-distance side too, on a dedicated truck with a firm delivery window.",
    ],
    neighborhoods: [
      { name: "Windsong Ranch", note: "Large master-planned community — HOA rules, long driveways and big inventories." },
      { name: "Star Trail", note: "Newer luxury homes — floor and door-frame protection for fresh finishes." },
      { name: "Downtown Prosper area", note: "Older homes and newer infill near Broadway and Coleman Street." },
    ],
    nearbyAreas: ["Frisco", "McKinney", "Little Elm", "The Colony", "Allen", "Plano"],
    services: ["Large-home and estate moves", "New-construction move-ins", "Full packing and unpacking", "Long-distance and out-of-state moves", "Moving with storage", "Piano, safe and specialty item moving"],
    zipCodes: ["75078"],
    faqs: [
      { q: "What crew size do I need for a large Prosper home?", a: "For most 4- and 5-bedroom homes we recommend 4 movers. Our calculator plans 12–18 hours for a 4-bedroom; a bigger crew keeps the move to a single day." },
      { q: "Do you protect new floors and walls?", a: "Yes. We lay floor runners, pad door frames and banisters, and wrap every piece of furniture — especially important in a newly finished home." },
      { q: "Are you licensed for moves into Prosper from out of state?", a: "Yes. One World Van Lines is registered with the FMCSA under USDOT 2388619 and MC 820945, and we run long-distance moves on dedicated trucks." },
    ],
  },
  rockwall: {
    name: "Rockwall", state: "TX",
    metaTitle: "Rockwall Movers, TX | One World Van Lines",
    metaDesc: "Movers in Rockwall, TX — Lake Ray Hubbard homes, Chandlers Landing, The Harbor and new subdivisions. Local & long-distance. Licensed & insured. Call (254) 435-5877.",
    headline: "Rockwall TX Moving Company — Lake Ray Hubbard and East DFW",
    intro: "Rockwall sits on the east shore of Lake Ray Hubbard, about 30 miles from our Carrollton headquarters via the President George Bush Turnpike and I-30. We move families into Rockwall's lakefront and newer subdivisions, and handle moves between Rockwall and the rest of the Metroplex.",
    body: [
      "Rockwall County has been one of the fastest-growing counties in Texas, and much of the housing is newer two-story construction in HOA communities — big inventories, stairs, and specific move-in rules. We confirm the HOA's truck and parking rules ahead of time and send the right crew size for a two-story home.",
      "Closer to the lake, gated communities like Chandlers Landing have security gates, winding streets and sloped lots where a full-size truck can't always park close to the door. We look at the access before move day so nothing has to be figured out at the gate.",
      "Many Rockwall moves are cross-Metroplex — from Plano, Richardson or Dallas out to the lake, or the reverse. Those are billed hourly like any local move, and the I-30 and Bush Turnpike routes keep drive time predictable outside rush hour, so we schedule start times to avoid the peak.",
    ],
    neighborhoods: [
      { name: "Chandlers Landing", note: "Gated lakeside community — gate access and sloped lots planned for in advance." },
      { name: "The Harbor area", note: "Condos and apartments near the lakefront shopping and dining district." },
      { name: "Newer subdivisions north of I-30", note: "Two-story homes with HOA move-in rules and large inventories." },
    ],
    nearbyAreas: ["Garland", "Mesquite", "Dallas", "Richardson", "Plano"],
    services: ["Local Rockwall moves", "Lakefront and gated-community moves", "Cross-Metroplex moves", "Long-distance moves", "Full packing and unpacking", "Moving with storage"],
    zipCodes: ["75087", "75032"],
    faqs: [
      { q: "Do you move to and from Rockwall from the rest of DFW?", a: "Yes. Moves between Rockwall and Dallas, Plano, Richardson or Garland are billed hourly like any local move, and we time the start to avoid I-30 rush hour." },
      { q: "Can you get a truck into Chandlers Landing?", a: "We check gate access and street layout before move day. If a full-size truck can't get close, we plan for it in advance rather than on the day." },
      { q: "How much does a Rockwall move cost?", a: "Local and cross-Metroplex moves are billed by crew size and hours with a 3-hour minimum, plus a 10% fuel/travel charge. Use the calculator for a price range based on your home size." },
    ],
  },
  "san-marcos": {
    name: "San Marcos", state: "TX",
    metaTitle: "San Marcos Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in San Marcos, TX. Serving Texas State University and Hays County. Free estimate — call (254) 435-5877.",
    headline: "San Marcos TX Moving Company — Hays County & University Movers",
    intro: "One World Van Lines serves San Marcos, the fast-growing Hays County city halfway between Austin and San Antonio. Home to Texas State University, San Marcos sees constant student, family, and apartment moving demand.",
    body: [
      "San Marcos blends a busy university community with rapid residential growth along the I-35 corridor. Our crews handle student apartment turnovers, family moves, and long-distance relocations alike, and we know the tight timing that comes with semester move-out dates.",
      "Whether you're moving near Texas State, into a new subdivision, or across state lines, we're licensed, insured, and transparent on pricing. San Marcos also sits at the center of the booming Austin-San Antonio corridor, so we run long-distance moves through here regularly.",
      "San Marcos sits about 235 miles from our Carrollton HQ down I-35, deep in the Austin-San Antonio corridor — a roughly 3.5-hour run our long-distance crews schedule weekly."
    ],
    neighborhoods: [
      { name: "Texas State campus area", note: "Student apartments and small-load moves with quick semester turnover." },
      { name: "Blanco Gardens / Historic San Marcos", note: "Older homes near downtown with narrower streets our crews plan for." },
    ],
    nearbyAreas: ["Kyle", "Buda", "New Braunfels", "Wimberley", "Austin", "Seguin"],
    services: ["Local San Marcos moves", "Student and apartment moves", "Family home moves", "DFW-to-San Marcos long-distance", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["78666"],
    faqs: [
      { q: "Do you handle student moves near Texas State University?", a: "Yes. We regularly handle student apartment and dorm-area moves in San Marcos, including quick turnovers around the academic calendar. Call (254) 435-5877 to book your date." },
      { q: "How much does it cost to hire movers in San Marcos, TX?", a: "San Marcos move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or request a quote online." },
    ],
  },
  "new-braunfels": {
    name: "New Braunfels", state: "TX",
    metaTitle: "New Braunfels Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in New Braunfels, TX. Serving New Braunfels and Comal County. Free estimate — call (254) 435-5877.",
    headline: "New Braunfels TX Moving Company — Comal County Movers",
    intro: "One World Van Lines serves New Braunfels and Comal County, the historic, fast-growing city between Austin and San Antonio. From riverfront neighborhoods to new subdivisions, our crews handle every move with care.",
    body: [
      "New Braunfels is one of the fastest-growing cities in Texas, drawing families and retirees with its rivers, charm, and central location between Austin and San Antonio. Our crews cover neighborhoods throughout the I-35 corridor and out toward Canyon Lake.",
      "Local move or long-distance relocation, we're licensed, insured, and transparent on pricing — no hidden fees. Riverfront and lake-area properties are common here, so we plan ahead for dock access, boat storage items, and gated-community entry.",
      "New Braunfels is the far end of our Austin-corridor route — roughly 250 miles and about 4 hours down I-35 from our Carrollton headquarters, typically scheduled as a dedicated-truck run."
    ],
    neighborhoods: [
      { name: "Gruene / Historic Downtown", note: "Older homes and buildings near the Guadalupe River with narrow streets our crews know well." },
      { name: "Canyon Lake area", note: "Lakefront properties requiring dock and boat-storage planning." },
    ],
    nearbyAreas: ["San Marcos", "Seguin", "Canyon Lake", "Schertz", "San Antonio", "Kyle"],
    services: ["Local New Braunfels moves", "Family and retiree relocations", "New subdivision move-ins", "DFW-to-New Braunfels long-distance", "Full packing and unpacking", "Apartment moves"],
    zipCodes: ["78130", "78132"],
    faqs: [
      { q: "How much do movers cost in New Braunfels?", a: "New Braunfels move costs depend on crew size, hours, and home size. We provide free itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you move riverfront or lake-area homes near New Braunfels?", a: "Yes — we regularly handle moves near the Guadalupe River and Canyon Lake, planning ahead for dock access and boat-related storage items." },
      { q: "Do you move between New Braunfels and San Marcos or San Antonio?", a: "Yes — this stretch of I-35 is one of the fastest-growing corridors in Texas, and we run moves between these cities on a regular basis." },
    ],
  },
  colleyville: {
    name: "Colleyville", state: "TX",
    metaTitle: "Colleyville Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Colleyville, TX. Luxury home moving in Colleyville and all of Tarrant County. Free estimate — call (254) 435-5877.",
    headline: "Colleyville TX Moving Company — Luxury Home Movers",
    intro: "One World Van Lines serves Colleyville with the white-glove moving service this upscale community demands. Large homes, high-value furnishings, and strict HOA requirements — we handle it all.",
    body: [
      "Colleyville is one of the most affluent cities in Tarrant County, known for its estate homes, top-rated schools, and tree-lined neighborhoods. Every move here requires careful planning and experienced crews.",
      "We coordinate HOA move-in rules, gate access, and tight scheduling windows. Whether you're moving within Colleyville or arriving from another state, our crew treats your home and belongings with the respect they deserve.",
      "Many Colleyville properties sit on acreage lots with long driveways and mature landscaping, so we plan truck placement and staging carefully to avoid any damage to the grounds.",
      "Colleyville is about a 20-mile run from our Carrollton HQ via SH-121 and Glade Road — an easy Mid-Cities dispatch our crews pair often with Grapevine and Southlake moves."
    ],
    neighborhoods: [
      { name: "Colleyville Woods", note: "Established luxury neighborhood with large lots and mature trees — careful truck access planning required." },
      { name: "Hilltop", note: "Hilly terrain with winding streets — our drivers know the best routes for oversized trucks." },
    ],
    nearbyAreas: ["Grapevine", "Southlake", "Keller", "Bedford", "Euless", "Hurst"],
    services: ["Luxury home moves in Colleyville", "Estate and white-glove moving", "Long-distance moves to/from Colleyville", "Full packing and unpacking", "HOA move-in coordination"],
    zipCodes: ["76034"],
    faqs: [
      { q: "How much do movers cost in Colleyville?", a: "Colleyville luxury home moves are priced by crew size, hours, and estate size. White-glove service is available. We provide free, itemized estimates with no hidden fees — call (254) 435-5877." },
      { q: "Do you provide crating for art and antiques?", a: "Yes — we bring custom crating and extra padding for fine art, antiques, and high-value furniture as part of our white-glove Colleyville service." },
      { q: "Do you handle moves on acreage properties with long driveways?", a: "Yes — Colleyville's larger lots are common, and we plan truck placement and staging in advance so the move goes smoothly without damaging landscaping." },
    ],
  },
  keller: {
    name: "Keller", state: "TX",
    metaTitle: "Keller Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Keller, TX. Local and long-distance moving throughout Keller and Tarrant County. Free estimate — call (254) 435-5877.",
    headline: "Keller TX Moving Company — Tarrant County Movers",
    intro: "One World Van Lines serves Keller with reliable, professional moving services. One of the most desirable suburbs in Tarrant County, Keller deserves movers who match its quality.",
    body: [
      "Keller is consistently ranked among the best places to live in Texas, with highly regarded schools, parks, and a strong community feel. Our crews handle Keller moves with the same care we bring to every job.",
      "From established neighborhoods to new developments near the Alliance area, we know Keller's streets and move requirements. Larger lots and two-story homes are common here, so we size crews accordingly to keep move day efficient. Call (254) 435-5877 for a free estimate.",
      "From Carrollton, Keller is roughly a 30-mile run via SH-121 and SH-114 through the airport corridor — about 40 minutes door to door outside peak traffic."
    ],
    neighborhoods: [
      { name: "Old Town Keller", note: "Established neighborhoods near the historic downtown with mature trees." },
      { name: "Alliance area", note: "Newer developments near the Alliance corridor with new-construction move-in coordination." },
    ],
    nearbyAreas: ["Colleyville", "Southlake", "North Richland Hills", "Fort Worth", "Hurst", "Bedford"],
    services: ["Local Keller moves", "New construction move-ins", "Family home moves", "Long-distance moves", "Full packing and unpacking"],
    zipCodes: ["76244", "76248", "76262"],
    faqs: [
      { q: "How much does it cost to move in Keller?", a: "Keller move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you handle new-construction move-ins in Keller?", a: "Yes — we coordinate with builders and HOAs on new-construction move-ins throughout Keller's growing neighborhoods." },
      { q: "Do you move between Keller and Southlake or Colleyville?", a: "Yes — these neighboring Tarrant County cities are close together, so moves between them are short, common jobs for our crews." },
      { q: "Do you move two-story homes on larger Keller lots?", a: "Yes — Keller's larger lots and two-story layouts are common, so we size crews and equipment for the extra stairs and yard access up front." },
    ],
  },
  hurst: {
    name: "Hurst", state: "TX",
    metaTitle: "Hurst Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Hurst, TX. Serving the HEB area with local and long-distance moves. Free estimate — call (254) 435-5877.",
    headline: "Hurst TX Moving Company — HEB Area Movers",
    intro: "One World Van Lines serves Hurst and the Hurst-Euless-Bedford (HEB) area in the heart of the Mid-Cities. We handle family homes, apartments, and offices throughout this established Tarrant County community.",
    body: [
      "Hurst is centrally located between Dallas and Fort Worth, making it convenient for families and professionals across the Metroplex. Our crews cover every neighborhood in the HEB area, including the shopping and apartment corridor around North East Mall.",
      "Local move or long-distance relocation, we show up on time, protect your belongings, and quote transparent pricing with no hidden fees. Because Hurst sits between so many Mid-Cities suburbs, we run short local moves here on a near-daily basis.",
      "Hurst sits about 25 miles from our Carrollton headquarters via SH-121 and SH-183 — the heart of the HEB Mid-Cities loop our crews drive every week."
    ],
    neighborhoods: [
      { name: "North East Mall area", note: "Apartment communities near the mall with straightforward elevator/parking access." },
      { name: "Central Hurst", note: "Established single-family neighborhoods with mature trees." },
    ],
    nearbyAreas: ["Euless", "Bedford", "North Richland Hills", "Colleyville", "Grapevine", "Arlington"],
    services: ["Local Hurst moves", "Apartment and condo moves", "Office and commercial relocation", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["76053", "76054"],
    faqs: [
      { q: "How much do movers cost in Hurst?", a: "Hurst move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you move apartments near North East Mall?", a: "Yes — apartment moves near North East Mall are common for us, and we coordinate parking and elevator access ahead of time." },
      { q: "Do you move between Hurst and other HEB cities same-day?", a: "Often, yes — Hurst-to-Euless or Hurst-to-Bedford moves are short trips, so same-day service is available depending on crew availability. Call (254) 435-5877 to check." },
    ],
  },
  desoto: {
    name: "DeSoto", state: "TX",
    metaTitle: "DeSoto Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in DeSoto, TX. Local and long-distance moving throughout DeSoto and southern Dallas. Free estimate — call (254) 435-5877.",
    headline: "DeSoto TX Moving Company — South Dallas County Movers",
    intro: "One World Van Lines serves DeSoto with professional, reliable moving services. South of Dallas, DeSoto is a growing community with diverse housing and strong family values.",
    body: [
      "DeSoto is a vibrant city in southern Dallas County with a mix of established neighborhoods and new developments along I-35E. Our crews handle local moves, long-distance relocations, and everything in between, including new-construction move-ins as the city continues to grow.",
      "Many DeSoto homes sit on larger lots than you'll find closer to downtown Dallas, so we plan crew size and truck access accordingly. ZIP codes served: 75115, 75123.",
      "DeSoto is roughly a 30-mile run from our Carrollton HQ straight down I-35E through Dallas — our crews typically schedule Best Southwest moves early to beat the downtown interchange traffic."
    ],
    neighborhoods: [
      { name: "Ruby Grove / Historic DeSoto", note: "Established neighborhoods with mature trees near the city center." },
      { name: "Southern DeSoto", note: "Newer subdivisions with larger lots and HOA coordination." },
    ],
    nearbyAreas: ["Duncanville", "Cedar Hill", "Dallas", "Lancaster", "Glenn Heights", "Midlothian"],
    services: ["Local DeSoto moves", "Family home moves", "Apartment and condo moves", "Long-distance moves", "Full packing and unpacking", "Office relocation"],
    zipCodes: ["75115", "75123"],
    faqs: [
      { q: "How much does it cost to move in DeSoto?", a: "DeSoto move costs vary by crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you move new-construction homes in DeSoto?", a: "Yes — we handle new-construction move-ins throughout DeSoto's growing subdivisions, coordinating with builder closing schedules." },
      { q: "Do you move between DeSoto and nearby Cedar Hill or Duncanville?", a: "Yes — these southern Dallas County cities are close together, so moves between them are short, common jobs for our crews." },
      { q: "Do you move families relocating along the I-35E corridor?", a: "Yes — I-35E gives quick access between DeSoto and downtown Dallas, and we regularly handle moves along that corridor." },
    ],
  },
  "cedar-hill": {
    name: "Cedar Hill", state: "TX",
    metaTitle: "Cedar Hill Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Cedar Hill, TX. Local and long-distance moving throughout Cedar Hill. Free estimate — call (254) 435-5877.",
    headline: "Cedar Hill TX Moving Company — South Dallas County Movers",
    intro: "One World Van Lines serves Cedar Hill with professional moving services. Known for its rolling hills, state park, and scenic views, Cedar Hill is a growing community south of Dallas.",
    body: [
      "Cedar Hill offers a unique mix of suburban living and natural beauty. Our crews handle moves throughout the city, from the hills near Cedar Hill State Park to the growing neighborhoods near Joe Pool Lake.",
      "The city's hilly terrain means some homes have steep driveways or multi-level lots — our crews plan equipment and truck placement accordingly. ZIP codes served: 75104.",
      "From Carrollton, Cedar Hill is about a 32-mile run via I-35E and US-67 — we time these Best Southwest corridor moves around the downtown Dallas mixmaster for reliable arrival windows."
    ],
    neighborhoods: [
      { name: "Joe Pool Lake area", note: "Newer homes near the lake, some with boat storage items to plan for." },
      { name: "Cedar Hill State Park corridor", note: "Hillside properties with steeper driveways our crews are equipped for." },
    ],
    nearbyAreas: ["DeSoto", "Duncanville", "Dallas", "Midlothian", "Lancaster", "Grand Prairie"],
    services: ["Local Cedar Hill moves", "Family home moves", "Apartment moves", "Long-distance moves", "Full packing and unpacking", "Specialty item moving"],
    zipCodes: ["75104"],
    faqs: [
      { q: "How much do movers cost in Cedar Hill?", a: "Cedar Hill move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you handle homes on hilly or steep lots near Cedar Hill State Park?", a: "Yes — our crews are equipped for the hillier terrain in Cedar Hill, including steep driveways and multi-level properties." },
      { q: "Do you move between Cedar Hill and DeSoto or Duncanville?", a: "Yes — these southern Dallas County cities sit close together, so moves between them are short, frequent jobs for our crews." },
    ],
  },
  duncanville: {
    name: "Duncanville", state: "TX",
    metaTitle: "Duncanville Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Duncanville, TX. Local and long-distance moving throughout Duncanville. Free estimate — call (254) 435-5877.",
    headline: "Duncanville TX Moving Company — South Dallas County Movers",
    intro: "One World Van Lines serves Duncanville with reliable, professional moving services. The 'City of Champions' is a well-established community with a strong sense of history and family.",
    body: [
      "Duncanville is one of the oldest communities in Dallas County, with a mix of historic homes near the city center and modern developments toward the edges. Our crews handle moves throughout the city with the same care we bring to every job.",
      "Whether you're moving into a longtime family home or a newer subdivision, we coordinate scheduling and truck access to keep move day simple. ZIP codes served: 75116, 75137, 75138.",
      "Duncanville sits roughly 28 miles south of our Carrollton headquarters via I-35E and US-67 — a Best Southwest run our crews make regularly, often paired with DeSoto and Cedar Hill jobs."
    ],
    neighborhoods: [
      { name: "Historic Duncanville", note: "Established homes near the city center with mature trees and older layouts." },
      { name: "Southern Duncanville", note: "Newer subdivisions with straightforward truck access." },
    ],
    nearbyAreas: ["DeSoto", "Cedar Hill", "Dallas", "Lancaster", "Grand Prairie", "Arlington"],
    services: ["Local Duncanville moves", "Family home moves", "Apartment moves", "Long-distance moves", "Full packing and unpacking", "Office relocation"],
    zipCodes: ["75116", "75137", "75138"],
    faqs: [
      { q: "How much does it cost to move in Duncanville?", a: "Duncanville move costs vary by crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you move between Duncanville and nearby DeSoto or Cedar Hill?", a: "Yes — these are short, common moves for us given how close the three cities are to each other." },
      { q: "Do you move historic homes near downtown Duncanville?", a: "Yes — we take extra care with the older homes near Duncanville's city center, including narrower doorways and mature landscaping." },
      { q: "Do you offer packing services for Duncanville moves?", a: "Yes — full and partial packing is available for any Duncanville move, and we bring our own boxes and padding materials." },
    ],
  },
  manor: {
    name: "Manor", state: "TX",
    metaTitle: "Manor Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Manor, TX. Local and long-distance moving throughout Manor and Travis County. Free estimate — call (254) 435-5877.",
    headline: "Manor TX Moving Company — Fast-Growing Austin Suburb",
    intro: "One World Van Lines serves Manor, one of the fastest-growing cities in Texas. Just east of Austin, Manor attracts families and young professionals with affordable homes and new developments.",
    body: [
      "Manor has grown rapidly over the past decade, bringing thousands of new homes and businesses along the US-290 corridor east of Austin. Our crews handle new construction move-ins, local moves, and long-distance relocations to Manor.",
      "Because so much of Manor's housing stock is new, we coordinate closely with builder closing schedules and HOA move-in requirements. ZIP codes served: 78653.",
      "Manor is about 195 miles from our Carrollton HQ — I-35 south to Austin, then a short hop east on US-290 — usually a 3-hour drive our Austin-corridor crews fold into their weekly rotation."
    ],
    neighborhoods: [
      { name: "Shadowglen", note: "Large master-planned community with HOA move-in coordination." },
      { name: "Historic Manor", note: "Older homes near the original town center." },
    ],
    nearbyAreas: ["Austin", "Pflugerville", "Elgin", "Taylor", "Round Rock"],
    services: ["Local Manor moves", "New construction move-ins", "Family home moves", "DFW-to-Manor long-distance", "Full packing and unpacking"],
    zipCodes: ["78653"],
    faqs: [
      { q: "How much do movers cost in Manor?", a: "Manor move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you handle new-construction move-ins in Manor?", a: "Yes — new-construction move-ins are common in Manor's rapidly growing subdivisions, and we coordinate around builder closing timelines." },
      { q: "Do you move families from DFW to Manor?", a: "Yes — we run DFW-to-Manor long-distance moves regularly as more families relocate to this growing Austin suburb, using dedicated trucks with guaranteed delivery windows." },
      { q: "Do you move families into Shadowglen or other Manor subdivisions?", a: "Yes — Shadowglen and Manor's other master-planned communities are a regular part of our schedule, with HOA move-in coordination handled in advance." },
    ],
  },
  bastrop: {
    name: "Bastrop", state: "TX",
    metaTitle: "Bastrop Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Bastrop, TX. Local and long-distance moving throughout Bastrop County. Free estimate — call (254) 435-5877.",
    headline: "Bastrop TX Moving Company — Historic City Movers",
    intro: "One World Van Lines serves Bastrop, the historic city along the Colorado River known for its charming downtown, state park, and growing community. We handle moves throughout Bastrop County with care.",
    body: [
      "Bastrop is one of the oldest towns in Texas, with a rich history along the Colorado River and a growing modern population as Austin's growth extends eastward. Our crews handle moves from historic downtown homes to new suburban developments.",
      "Bastrop's mix of century-old homes and brand-new subdivisions means every move is a little different — our crews adjust equipment and crew size to match the property. ZIP codes served: 78602.",
      "From Carrollton, Bastrop is roughly a 215-mile run — I-35 to Austin, then SH-71 east along the Colorado River — about 3.5 hours that we schedule as part of our regular Greater Austin service."
    ],
    neighborhoods: [
      { name: "Historic Downtown Bastrop", note: "Century-old homes near the Colorado River with narrow streets our crews plan for." },
      { name: "Colovista / Pine Forest", note: "Newer subdivisions and golf communities with HOA coordination." },
    ],
    nearbyAreas: ["Austin", "San Marcos", "Elgin", "Lockhart", "Smithville"],
    services: ["Local Bastrop moves", "Historic home moves", "Family home moves", "DFW-to-Bastrop long-distance", "Full packing and unpacking"],
    zipCodes: ["78602"],
    faqs: [
      { q: "How much do movers cost in Bastrop?", a: "Bastrop move costs vary by crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you move historic homes in downtown Bastrop?", a: "Yes — we regularly move historic homes near downtown Bastrop, taking extra care with older structures, narrow doorways, and tight street access." },
      { q: "Do you move between Bastrop and Austin?", a: "Yes — Bastrop-to-Austin is a common route for us as Austin's growth continues to push east along SH-71 and SH-21." },
    ],
  },
  lakeway: {
    name: "Lakeway", state: "TX",
    metaTitle: "Lakeway Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Lakeway, TX. Luxury home moving on Lake Travis and throughout Lakeway. Free estimate — call (254) 435-5877.",
    headline: "Lakeway TX Moving Company — Lake Travis Luxury Movers",
    intro: "One World Van Lines serves Lakeway with the white-glove moving service this upscale Lake Travis community demands. Waterfront homes, hillside properties, and gated communities — we handle it all.",
    body: [
      "Lakeway is one of the most desirable addresses in the Austin area, with stunning views of Lake Travis, golf courses, and luxury homes. Every move here requires careful planning and experienced crews.",
      "We coordinate HOA rules, gate access, and steep driveway access. Whether you're moving within Lakeway or arriving from DFW, our crew treats your home with the respect it deserves.",
      "Waterfront properties along Lake Travis often include boat storage, dock equipment, and outdoor furniture that need extra planning, and we bring a crew sized for Lakeway's larger custom homes.",
      "Lakeway sits about 215 miles from our Carrollton headquarters — I-35 to Austin, then west on RM 620 along Lake Travis — a roughly 3.5-hour run we plan around lake-community gate access."
    ],
    neighborhoods: [
      { name: "The Hills", note: "Gated golf community with luxury homes — we coordinate access and HOA requirements." },
      { name: "Lakeway Proper", note: "Waterfront and hillside properties requiring careful truck access and equipment planning." },
    ],
    nearbyAreas: ["Austin", "Bee Cave", "Dripping Springs", "Cedar Park", "Leander", "Spicewood"],
    services: ["Luxury home moves in Lakeway", "Lakefront property moving", "Hillside home moves", "Long-distance moves", "Full packing and unpacking", "White-glove furniture handling"],
    zipCodes: ["78734", "78738"],
    faqs: [
      { q: "How much do movers cost in Lakeway?", a: "Lakeway luxury home moves are priced by crew size, hours, and estate size. White-glove service is available. We provide free, itemized estimates with no hidden fees — call (254) 435-5877." },
      { q: "Do you move Lake Travis waterfront homes with dock or boat equipment?", a: "Yes — we plan ahead for boat storage, dock equipment, and outdoor furniture common at Lakeway's waterfront properties." },
      { q: "Do you coordinate gate access for The Hills or other gated Lakeway communities?", a: "Yes — we confirm gate codes and HOA move-in paperwork ahead of time for The Hills and Lakeway's other gated neighborhoods." },
    ],
  },
  "bee-cave": {
    name: "Bee Cave", state: "TX",
    metaTitle: "Bee Cave Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Bee Cave, TX. Local and long-distance moving throughout Bee Cave and Hill Country. Free estimate — call (254) 435-5877.",
    headline: "Bee Cave TX Moving Company — Hill Country Movers",
    intro: "One World Van Lines serves Bee Cave, the growing Hill Country community just west of Austin. From shopping centers to residential neighborhoods, our crews handle every move with professionalism.",
    body: [
      "Bee Cave has grown rapidly from a small community to a thriving suburban destination with the Hill Country Galleria, new neighborhoods, and a mix of retail and residential. Our crews handle local and long-distance moves throughout, including hillside properties with steeper driveways.",
      "Many Bee Cave homes back up to Hill Country terrain, so our crews plan truck placement and equipment carefully for narrower or winding streets. ZIP codes served: 78733, 78738.",
      "Bee Cave is roughly 215 miles from our Carrollton HQ — down I-35, then west through Austin on SH-71 into the Hill Country — a 3.5-hour run our crews coordinate with Lakeway deliveries."
    ],
    neighborhoods: [
      { name: "Falconhead", note: "Golf-course community with HOA coordination and hillside lots." },
      { name: "Hill Country Galleria area", note: "Newer homes and townhomes near the retail and dining district." },
    ],
    nearbyAreas: ["Austin", "Lakeway", "Dripping Springs", "Cedar Park", "Leander"],
    services: ["Local Bee Cave moves", "Family home moves", "Apartment moves", "DFW-to-Bee Cave long-distance", "Full packing and unpacking"],
    zipCodes: ["78733", "78738"],
    faqs: [
      { q: "How much do movers cost in Bee Cave?", a: "Bee Cave move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you handle hillside or Hill Country properties in Bee Cave?", a: "Yes — our crews are experienced with the winding streets and steeper driveways common in Bee Cave's Hill Country neighborhoods." },
      { q: "Do you move between Bee Cave and Austin or Lakeway?", a: "Yes — these Hill Country communities are close together, so moves between them are short, common jobs for our crews." },
    ],
  },
  "dripping-springs": {
    name: "Dripping Springs", state: "TX",
    metaTitle: "Dripping Springs Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Dripping Springs, TX. The 'Gateway to the Hill Country.' Free estimate — call (254) 435-5877.",
    headline: "Dripping Springs TX Moving Company — Hill Country Gateway",
    intro: "One World Van Lines serves Dripping Springs, the 'Gateway to the Hill Country' and one of the fastest-growing communities in the Austin area. Known for wineries, rolling hills, and beautiful homes.",
    body: [
      "Dripping Springs has become a destination for families seeking Hill Country living with Austin proximity. Our crews handle moves from downtown Dripping Springs to the sprawling ranch properties and new subdivisions along US-290.",
      "Because many properties here sit on acreage with long driveways, gravel roads, or gated entries, we plan truck access and equipment ahead of time. ZIP codes served: 78620.",
      "From our Carrollton headquarters, Dripping Springs is about a 225-mile, 3.5-hour run — I-35 to Austin, then US-290 west into the Hill Country, where we plan ahead for long ranch driveways."
    ],
    neighborhoods: [
      { name: "Downtown Dripping Springs", note: "Village center with shops and homes near US-290." },
      { name: "Belterra / Headwaters", note: "Master-planned communities with HOA move-in coordination." },
    ],
    nearbyAreas: ["Austin", "Bee Cave", "Lakeway", "Driftwood", "Wimberley", "Buda"],
    services: ["Local Dripping Springs moves", "Ranch and estate property moves", "Family home moves", "DFW-to-Dripping Springs long-distance", "Full packing and unpacking"],
    zipCodes: ["78620"],
    faqs: [
      { q: "How much do movers cost in Dripping Springs?", a: "Dripping Springs move costs vary by crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you move ranch or acreage properties near Dripping Springs?", a: "Yes — we regularly handle moves on larger acreage properties, planning ahead for long driveways, gravel roads, and gated access." },
      { q: "Do you move between Dripping Springs and Austin?", a: "Yes — the US-290 corridor between Dripping Springs and Austin is a route we run regularly as the area continues to grow." },
      { q: "Do you move families into Belterra or Headwaters?", a: "Yes — Belterra and Headwaters are common destinations for us, and we coordinate HOA move-in requirements ahead of time." },
    ],
  },
  wimberley: {
    name: "Wimberley", state: "TX",
    metaTitle: "Wimberley Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Wimberley, TX. A Hill Country jewel — local and long-distance moves available. Free estimate — call (254) 435-5877.",
    headline: "Wimberley TX Moving Company — Hill Country Jewel Movers",
    intro: "One World Van Lines serves Wimberley, the charming Hill Country town known for its art galleries, natural springs, and scenic beauty. We handle moves throughout this unique community with care.",
    body: [
      "Wimberley is one of the most beautiful communities in the Texas Hill Country, known for the Blue Hole, art galleries, and winding rural roads. Our crews handle moves from the village center to the sprawling ranch properties and everything in between.",
      "Many Wimberley homes are set back on private roads or hillside lots, so we plan equipment and truck access carefully in advance. ZIP codes served: 78676.",
      "Wimberley is one of our farthest Hill Country destinations — roughly 240 miles and about 4 hours from Carrollton via I-35 and RM 12 — typically scheduled as a dedicated-truck move."
    ],
    neighborhoods: [
      { name: "Wimberley Village", note: "Shops and homes near the town square with narrower streets." },
      { name: "Woodcreek", note: "Golf-course community with HOA coordination." },
    ],
    nearbyAreas: ["Dripping Springs", "San Marcos", "Austin", "Buda", "Kyle", "Blanco"],
    services: ["Local Wimberley moves", "Ranch and property moves", "Family home moves", "DFW-to-Wimberley long-distance", "Full packing and unpacking"],
    zipCodes: ["78676"],
    faqs: [
      { q: "How much do movers cost in Wimberley?", a: "Wimberley move costs depend on crew size, hours, and home size. We provide free, itemized estimates with no hidden fees — call (254) 435-5877 or get a quote online." },
      { q: "Do you move ranch or hillside properties near Wimberley?", a: "Yes — we regularly handle moves on rural and hillside properties around Wimberley, planning ahead for private roads and long driveways." },
      { q: "Do you move between Wimberley and San Marcos or Austin?", a: "Yes — these Hill Country routes are common for us, and we plan around the winding rural roads that connect them." },
      { q: "Do you offer packing help for Wimberley moves?", a: "Yes — full and partial packing services are available, and we bring our own boxes and padding for fragile items like art and pottery, common in this artist community." },
    ],
  },
  houston: {
    name: "Houston", state: "TX",
    metaTitle: "Houston Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Houston, TX. Local, long-distance, apartment, and office moving across Houston. Free estimate — call (254) 435-5877.",
    headline: "Houston's Trusted Moving Company — One World Van Lines",
    intro: "One World Van Lines serves the entire Houston Metroplex, from downtown high-rises to suburban homes in The Woodlands, Katy, Sugar Land, and beyond. Licensed, insured, and family-owned since 2012.",
    body: [
      "Houston is the fourth-largest city in America and the heart of the Texas energy corridor. Whether you are moving into a downtown high-rise, a Medical Center condo, or a suburban home in the Energy Corridor, our crews know the Houston metro inside and out.",
      "We handle Houston moves of every size — from studio apartments to multi-bedroom family homes, from local moves within the Houston Metroplex to long-distance relocations from Dallas, Austin, or out of state.",
      "ZIP codes served: 77002, 77004, 77005, 77006, 77007, 77008, 77019, 77024, 77027, 77030, 77042, 77046, 77054, 77056, 77057, 77063, 77077, 77079, 77080, 77081, 77082, 77084, 77090, 77094, 77095, 77096, 77098, 77099, 77201, 77339, 77345, 77346, 77377, 77379, 77380, 77381, 77382, 77386, 77388, 77389, 77396, 77401, 77429, 77433, 77449, 77450, 77459, 77469, 77477, 77478, 77479, 77489, 77493, 77494, 77498, 77502, 77503, 77504, 77505, 77506, 77520, 77530, 77532, 77536, 77546, 77547, 77571, 77573, 77581, 77584, 77586, 77587, 77598, 77601.",
      "Houston is about 250 miles from our Carrollton headquarters — a straight I-45 run our long-distance crews make weekly, usually 3.5 to 4 hours, which lets us load in DFW and deliver in Houston the same day."
    ],
    neighborhoods: [
      { name: "Downtown / Midtown", note: "High-rise and loft moves — freight elevator scheduling and COI coordination." },
      { name: "Uptown / Galleria", note: "Luxury apartments and condos with valet and loading dock requirements." },
      { name: "The Heights", note: "Historic homes with character and tight street access — plan ahead." },
      { name: "River Oaks / Memorial", note: "Estate and luxury home moving with white-glove service." },
      { name: "Energy Corridor", note: "Corporate relocations and family moves near the oil and gas hub." },
    ],
    nearbyAreas: ["The Woodlands", "Katy", "Sugar Land", "Cypress", "Pearland", "Spring", "Conroe", "Tomball", "League City", "Dallas", "Austin", "Fort Worth", "Plano"],
    services: ["Local Houston moves", "Houston apartment and high-rise moves", "Houston office and commercial relocation", "Long-distance moves to/from Houston", "Full packing and unpacking", "Climate-controlled storage"],
    zipCodes: ["77002", "77004", "77005", "77006", "77007", "77008", "77019", "77024", "77027", "77030", "77042", "77046", "77054", "77056", "77057", "77063", "77077", "77079", "77080", "77081", "77082", "77084", "77090", "77094", "77095", "77096", "77098", "77099", "77201", "77339", "77345", "77346", "77377", "77379", "77380", "77381", "77382", "77386", "77388", "77389", "77396", "77401", "77429", "77433", "77449", "77450", "77459", "77469", "77477", "77478", "77479", "77489", "77493", "77494", "77498", "77502", "77503", "77504", "77505", "77506", "77520", "77530", "77532", "77536", "77546", "77547", "77571", "77573", "77581", "77584", "77586", "77587", "77598", "77601"],
    faqs: [
      { q: "How much do movers cost in Houston?", a: "Houston move costs vary by crew size, hours, and home size. Long-distance moves to/from Houston are priced by volume and distance. We provide free, itemized estimates with no hidden fees — call (254) 435-5877." },
      { q: "Do you move apartments and high-rises in Houston?", a: "Yes. We handle Houston apartment and high-rise moves with freight elevator coordination, COI provision, and floor protection. We know the buildings in Downtown, Uptown, the Galleria, and the Medical Center." },
    ],
  },
  "the-woodlands": {
    name: "The Woodlands", state: "TX",
    metaTitle: "The Woodlands Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in The Woodlands, TX. Local and long-distance moving throughout The Woodlands. Free estimate — call (254) 435-5877.",
    headline: "The Woodlands TX Moving Company — Master-Planned Community Movers",
    intro: "One World Van Lines serves The Woodlands, one of Texas's most celebrated master-planned communities. From the villages to Town Center, our crews handle every move with the care this community deserves.",
    body: [
      "The Woodlands is a collection of villages, each with its own character and amenities. Whether you are moving to Town Center, East Shore, Hughes Landing, or the established family villages, our crews know the HOA rules, access points, and canopy roads.",
      "Because The Woodlands sits along I-45 just north of Houston, we also handle a steady flow of corporate relocations tied to the energy and healthcare employers based here.",
      "We serve all ZIP codes in The Woodlands: 77354, 77375, 77380, 77381, 77382, 77383, 77384, 77385, 77386, 77389, 77393.",
      "The Woodlands is the first Houston-metro stop coming down I-45 — about 220 miles and 3.5 hours from our Carrollton HQ, often paired with Spring and Conroe deliveries on the same southbound run."
    ],
    neighborhoods: [
      { name: "Town Center", note: "High-rise and condo moves with freight elevator reservations and COI requirements." },
      { name: "East Shore", note: "Gated lakefront community — coordinate access and HOA move-in procedures." },
      { name: "Hughes Landing", note: "Mixed-use residential with retail below — loading dock coordination." },
      { name: "Panther Creek / Cochran's Crossing", note: "Established family neighborhoods with mature trees and wide streets." },
    ],
    nearbyAreas: ["Houston", "Spring", "Conroe", "Tomball", "Magnolia", "Montgomery", "Cypress", "Katy", "Sugar Land"],
    services: ["Local The Woodlands moves", "Village-to-village moves", "Town Center apartment moves", "Long-distance moves to/from The Woodlands", "Full packing and unpacking", "Corporate relocation"],
    zipCodes: ["77354", "77375", "77380", "77381", "77382", "77383", "77384", "77385", "77386", "77389", "77393"],
    faqs: [
      { q: "How much do movers cost in The Woodlands?", a: "The Woodlands move costs depend on crew size, hours, and home size. Long-distance moves to/from The Woodlands are priced by volume and distance. We provide free, itemized estimates with no hidden fees — call (254) 435-5877." },
      { q: "Do you handle corporate relocations to The Woodlands?", a: "Yes — corporate relocations are common here given the concentration of energy and healthcare employers, and we coordinate with relocation companies when needed." },
    ],
  },
  katy: {
    name: "Katy", state: "TX",
    metaTitle: "Katy Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Katy, TX. Local and long-distance moving throughout Katy, Cinco Ranch, and nearby. Free estimate — call (254) 435-5877.",
    headline: "Katy TX Moving Company — Cinco Ranch & Beyond",
    intro: "One World Van Lines serves Katy, one of Houston's fastest-growing suburbs. From Cinco Ranch to Seven Meadows, our crews handle every move with the care and efficiency Katy families expect.",
    body: [
      "Katy blends small-town Texas charm with explosive growth, master-planned communities, and some of the best schools in the state. Whether you are moving within Katy or arriving from DFW or Austin, our crews know the area and the communities.",
      "Katy sits along I-10 west of Houston, so our crews regularly run moves between Katy and the Energy Corridor, downtown Houston, and neighboring Fulshear and Richmond.",
      "We serve all ZIP codes in Katy: 77449, 77450, 77491, 77492, 77493, 77494.",
      "From Carrollton, Katy is roughly a 265-mile run — I-45 to Houston, then west on I-10 through the Energy Corridor — about 4 hours that we schedule as a dedicated long-distance move."
    ],
    neighborhoods: [
      { name: "Cinco Ranch", note: "The flagship master-planned community with golf, lakes, and trails — wide streets and mover-friendly." },
      { name: "Seven Meadows", note: "Upscale community near the Westpark Tollway — newer construction and larger lots." },
      { name: "Grand Lakes", note: "Family-friendly with newer homes and a slightly more rural feel." },
      { name: "Firethorne / Cross Creek Ranch", note: "Western edge communities with new construction and great value." },
    ],
    nearbyAreas: ["Houston", "The Woodlands", "Sugar Land", "Cypress", "Pearland", "Spring", "Fulshear", "Brookshire", "Richmond", "Rosenberg"],
    services: ["Local Katy moves", "Cinco Ranch and master-planned community moves", "Family home moves", "Long-distance moves to/from Katy", "Full packing and unpacking", "New construction move-ins"],
    zipCodes: ["77449", "77450", "77491", "77492", "77493", "77494"],
    faqs: [
      { q: "How much do movers cost in Katy?", a: "Katy move costs vary by crew size, hours, and home size. Long-distance moves to/from Katy are priced by volume and distance. We provide free, itemized estimates with no hidden fees — call (254) 435-5877." },
      { q: "Do you move between Katy and the Energy Corridor or downtown Houston?", a: "Yes — I-10 makes Katy-to-Energy Corridor and Katy-to-downtown moves a regular part of our schedule." },
    ],
  },
  "sugar-land": {
    name: "Sugar Land", state: "TX",
    metaTitle: "Sugar Land Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Sugar Land, TX. Local and long-distance moving throughout Sugar Land and First Colony. Free estimate — call (254) 435-5877.",
    headline: "Sugar Land TX Moving Company — First Colony & Riverstone Movers",
    intro: "One World Van Lines serves Sugar Land, one of Houston's most desirable and diverse suburbs. From First Colony to Riverstone, our crews handle every move with professionalism and care.",
    body: [
      "Sugar Land blends a walkable town center, thriving job market, top schools, and a diversity that makes the food scene alone worth the move. Whether you are moving within Sugar Land or arriving from DFW or Austin, our crews know the area.",
      "Sugar Land Town Square draws many condo and townhome moves, and our crews plan for the loading dock and garage-access rules common to those buildings.",
      "We serve all ZIP codes in Sugar Land: 77478, 77479, 77487, 77496, 77498.",
      "Sugar Land sits about 265 miles from our Carrollton headquarters — I-45 south, then around Houston on the Sam Houston Tollway to US-59 — a roughly 4-hour run our Houston-corridor crews know well."
    ],
    neighborhoods: [
      { name: "First Colony", note: "The original master-planned community — mature trees and established homes." },
      { name: "Riverstone", note: "Upscale with golf, lakes, and resort-like amenities — newer construction." },
      { name: "Telfair", note: "Walkable, modern, with a mix of family homes and luxury townhomes." },
      { name: "New Territory / Greatwood", note: "Established family communities with excellent schools and parks." },
    ],
    nearbyAreas: ["Houston", "Katy", "The Woodlands", "Cypress", "Pearland", "Missouri City", "Stafford", "Richmond", "Rosenberg", "Fulshear"],
    services: ["Local Sugar Land moves", "First Colony and Riverstone community moves", "Family home moves", "Long-distance moves to/from Sugar Land", "Full packing and unpacking", "Town Center condo moves"],
    zipCodes: ["77478", "77479", "77487", "77496", "77498"],
    faqs: [
      { q: "How much do movers cost in Sugar Land?", a: "Sugar Land move costs depend on crew size, hours, and home size. Long-distance moves to/from Sugar Land are priced by volume and distance. We provide free, itemized estimates with no hidden fees — call (254) 435-5877." },
      { q: "Do you move condos and townhomes near Sugar Land Town Square?", a: "Yes — we regularly move residents in and out of Town Square condos and townhomes, coordinating loading dock and garage access ahead of time." },
    ],
  },
  pearland: {
    name: "Pearland", state: "TX",
    metaTitle: "Pearland Movers | One World Van Lines",
    metaDesc: "Licensed, bonded & insured movers in Pearland, TX. Local and long-distance moving throughout Pearland, Shadow Creek. Free estimate — call (254) 435-5877.",
    headline: "Pearland TX Moving Company — Shadow Creek Ranch & Beyond",
    intro: "One World Van Lines serves Pearland, one of Houston's fastest-growing suburbs. From Shadow Creek Ranch to the Medical Center corridor, our crews handle every move with the care Pearland families expect.",
    body: [
      "Pearland offers something rare: proximity to Houston's major employment centers without the inner-loop price tag. The Texas Medical Center is fifteen minutes north, and the city is a magnet for medical professionals and growing families.",
      "Pearland Parkway and Highway 288 give quick access to both downtown Houston and the Medical Center, which is why we see a steady stream of moves tied to healthcare careers here.",
      "We serve all ZIP codes in Pearland: 77581, 77583, 77584, 77588.",
      "From our Carrollton headquarters, Pearland is about a 265-mile run — I-45 straight through Houston to SH-288 — roughly 4 hours, scheduled as a dedicated truck so your goods ride alone."
    ],
    neighborhoods: [
      { name: "Shadow Creek Ranch", note: "The flagship master-planned community with lakes, trails, parks, and pools — wide streets and mover-friendly." },
      { name: "Silverlake / Dixie Farm Road", note: "Established, family-friendly neighborhoods near the heart of Pearland." },
      { name: "Southern Trails / Westwood", note: "Newer construction with modern amenities and a quieter setting on the western edge." },
    ],
    nearbyAreas: ["Houston", "Sugar Land", "The Woodlands", "Katy", "Missouri City", "Friendswood", "League City", "Alvin", "Manvel", "Rosharon"],
    services: ["Local Pearland moves", "Shadow Creek Ranch community moves", "Family home moves", "Long-distance moves to/from Pearland", "Full packing and unpacking", "Medical Center corridor moves"],
    zipCodes: ["77581", "77583", "77584", "77588"],
    faqs: [
      { q: "How much do movers cost in Pearland?", a: "Pearland move costs depend on crew size, hours, and home size. Long-distance moves to/from Pearland are priced by volume and distance. We provide free, itemized estimates with no hidden fees — call (254) 435-5877." },
      { q: "Do you move medical professionals relocating to the Texas Medical Center area?", a: "Yes — Pearland's proximity to the Medical Center means we regularly help healthcare professionals relocate here, often on tight timelines tied to new job start dates." },
    ],
  },
};

const schema = z.object({
  fullName: z.string().min(2, "Name required"),
  phone: z.string().min(10, "Phone required"),
  email: z.string().email("Valid email required"),
  moveDate: z.string().min(1, "Date required"),
  bedroomCount: z.coerce.number().min(0).max(10),
  moveType: z.string().min(1, "Type required"),
});

export const citySlugs = Object.keys(cityData);

export default function CityLanding() {
  const { city: citySlug } = useParams<{ city: string }>();
  const city = citySlug ? cityData[citySlug] : undefined;
  const relatedGuides = (citySlug && cityBlogLinks[citySlug]) || [];
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const sendForm = useSendForm();
  const honeypot = useHoneypot();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", phone: "", email: "", moveDate: "", bedroomCount: 2, moveType: "residential" },
  });

  const onSubmit = (values: z.infer<typeof schema>) => {
    sendForm.mutate({
      formType: "city_quote",
      formLabel: `${city?.name ?? "City"} page quote`,
      name: values.fullName,
      email: values.email,
      phone: values.phone,
      website: honeypot.getValue(),
      fields: {
        city: `${city?.name ?? ""}, TX`,
        moveDate: values.moveDate,
        bedrooms: values.bedroomCount,
        moveType: values.moveType,
      },
    }, {
      onSuccess: () => { setSubmitted(true); toast({ title: "Request received!", description: "We'll call you within 1 hour." }); },
      onError: () => toast({ title: "Error", description: "Please call us at (254) 435-5877.", variant: "destructive" }),
    });
  };

  if (!city) return <NotFound />;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    "name": "One World Van Lines",
    "url": `https://oneworldvanlines.net/locations/${citySlug}`,
    "telephone": "+1-254-435-5877",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "2305 Belt Line Rd Ste 120B",
      "addressLocality": "Carrollton",
      "addressRegion": "TX",
      "postalCode": "75006",
      "addressCountry": "US"
    },
    "areaServed": cityEntity(city.name),
    "description": city.intro
  };

  // Standardized licensed-mover Q&A on every city page — built ONLY from
  // verified facts (USDOT/MC, HQ address, founding year, hours); the city name
  // is the only per-page variable, so nothing city-specific can be invented.
  const licensedFaq = {
    q: `Is One World Van Lines a licensed mover in ${city.name}, TX?`,
    a: `Yes. One World Van Lines is a licensed, bonded, and insured moving company (USDOT 2388619, MC 820945) serving ${city.name} and the surrounding area. We are a direct carrier — not a broker — founded in 2012 and headquartered at 2305 Belt Line Rd Ste 120B, Carrollton, TX 75006. Crews are available Monday through Saturday, 7:00 AM to 9:00 PM.`,
  };
  const cityFaqs = [...(city.faqs ?? []), licensedFaq];

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://oneworldvanlines.net/" },
      { "@type": "ListItem", "position": 2, "name": "Service Areas", "item": "https://oneworldvanlines.net/areas" },
      { "@type": "ListItem", "position": 3, "name": `Movers in ${city.name}, TX`, "item": `https://oneworldvanlines.net/locations/${citySlug}` }
    ]
  };

  return (
    <PublicLayout>
      <SeoHead
        title={city.metaTitle}
        description={city.metaDesc}
        canonical={`/locations/${citySlug}`}
        schema={[structuredData, breadcrumbSchema, ...(cityFaqs.length > 0 ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": cityFaqs.map(f => ({
            "@type": "Question",
            "name": f.q,
            "acceptedAnswer": { "@type": "Answer", "text": f.a }
          }))
        }] : [])]}
      />

      {/* Hero */}
      <section className="bg-primary text-primary-foreground py-20 px-4">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-secondary" />
              <span className="text-sm text-secondary font-medium">{city.name}, TX</span>
              {city.isHQ && <span className="bg-secondary text-secondary-foreground text-xs px-2 py-0.5 rounded font-bold">Our HQ</span>}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">{city.headline}</h1>
            <p className="text-primary-foreground/70 text-lg leading-relaxed mb-6">{city.intro}</p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mb-6">
              {["Licensed, Bonded & Insured", "No Hidden Fees", "1-Hour Response", "Direct Carrier"].map(badge => (
                <div key={badge} className="flex items-center gap-1.5 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-secondary" /> {badge}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex gap-0.5">{[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />)}</div>
              <span className="text-sm text-primary-foreground/70">Founded 2012 · Licensed & Insured</span>
            </div>
          </motion.div>

          {/* Quote Form */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="bg-background text-foreground rounded-xl p-6 shadow-2xl">
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <h3 className="text-xl font-serif font-bold mb-2">Request Received</h3>
                <p className="text-muted-foreground text-sm">A coordinator will call you within 1 hour (Mon–Sat, 7am–9pm CST).</p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-serif font-bold mb-1">Free {city.name} Moving Quote</h3>
                <p className="text-sm text-muted-foreground mb-4">We respond within 1 hour · No obligation</p>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                    <FormField control={form.control} name="moveDate" render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <MoveDatePicker
                            value={field.value}
                            onChange={field.onChange}
                            error={form.formState.errors.moveDate?.message}
                          />
                        </FormControl>
                      </FormItem>
                    )} />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <FormField control={form.control} name="bedroomCount" render={({ field }) => (
                        <FormItem><FormLabel>Bedrooms</FormLabel>
                          <Select onValueChange={(v) => field.onChange(Number(v))} defaultValue={String(field.value)}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>{[0,1,2,3,4,5].map(n => <SelectItem key={n} value={String(n)}>{n === 0 ? "Studio" : `${n} BR`}</SelectItem>)}</SelectContent>
                          </Select><FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name="moveType" render={({ field }) => (
                        <FormItem><FormLabel>Move Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                              <SelectItem value="residential">Home</SelectItem>
                              <SelectItem value="apartment">Apartment</SelectItem>
                              <SelectItem value="commercial">Office</SelectItem>
                            </SelectContent>
                          </Select><FormMessage />
                        </FormItem>
                      )} />
                    </div>
                    <Button type="submit" className="w-full" disabled={sendForm.isPending}>
                      {sendForm.isPending ? "Submitting..." : `Get My ${city.name} Moving Quote`}
                    </Button>
                  </form>
                </Form>
              </>
            )}
          </motion.div>
        </div>
      </section>

      {/* Body */}
      <div className="max-w-5xl mx-auto px-4 py-20">
        <div className="grid lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2">
            <h2 className="text-3xl font-serif font-bold mb-6">Moving in {city.name}, TX</h2>
            {city.body.map((para, i) => <p key={i} className="text-muted-foreground leading-relaxed mb-4">{para}</p>)}

            {/* Neighborhood-level content — key differentiator vs competitors */}
            {city.neighborhoods && city.neighborhoods.length > 0 && (
              <div className="mt-10">
                <h3 className="text-2xl font-serif font-bold mb-2">Neighborhoods We Move in {city.name}</h3>
                <p className="text-muted-foreground mb-6">We don't just know {city.name} — we know your block.</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {city.neighborhoods.map(n => (
                    <div key={n.name} className="bg-muted/30 border border-border rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <MapPin className="w-4 h-4 text-primary shrink-0" />
                        <span className="font-semibold text-sm">{n.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{n.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <h3 className="text-2xl font-serif font-bold mt-10 mb-4">Services We Provide in {city.name}</h3>
            <div className="space-y-2">
              {city.services.map(service => {
                const href = getServiceLink(service);
                return (
                  <div key={service} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    {href ? (
                      <Link href={href} className="hover:text-primary hover:underline transition-colors">{service}</Link>
                    ) : (
                      <span>{service}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {city.zipCodes && city.zipCodes.length > 0 && (
              <div className="mt-8 bg-muted/40 rounded-xl p-5">
                <h4 className="font-medium mb-2">ZIP Codes Served in {city.name}</h4>
                <div className="flex flex-wrap gap-2">
                  {city.zipCodes.map(zip => <span key={zip} className="text-sm bg-background border border-border px-3 py-1 rounded">{zip}</span>)}
                </div>
              </div>
            )}

            {/* FAQ section for AIO / AI search */}
            {cityFaqs.length > 0 && (
              <div className="mt-12">
                <h3 className="text-2xl font-serif font-bold mb-6">{city.name} Moving FAQ</h3>
                <div className="space-y-4">
                  {cityFaqs.map((faq, i) => (
                    <div key={i} className="border border-border rounded-xl p-5">
                      <h4 className="font-semibold mb-2">{faq.q}</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related moving guides from the blog */}
            {relatedGuides.length > 0 && (
              <div className="mt-12">
                <h3 className="text-2xl font-serif font-bold mb-2">{city.name} Moving Guides</h3>
                <p className="text-muted-foreground text-sm mb-6">In-depth guides from our moving experts to help you plan your {city.name} move.</p>
                <div className="space-y-3">
                  {relatedGuides.map(g => (
                    <Link key={g.slug} href={`/blog/${g.slug}`} className="flex items-center justify-between gap-3 border border-border rounded-xl p-4 hover:border-primary/40 hover:bg-muted/40 transition-colors group">
                      <span className="font-medium text-sm group-hover:text-primary">{g.title}</span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="bg-secondary/30 rounded-xl p-6 mb-6">
              <h4 className="font-serif font-bold text-lg mb-4">Contact Us</h4>
              <a href="tel:2544355877" className="flex items-center gap-2 text-foreground font-medium mb-3 hover:text-primary">
                <Phone className="w-5 h-5 text-primary" /> (254) 435-5877
              </a>
              <a href="https://wa.me/12544355877" className="flex items-center gap-2 text-foreground font-medium mb-3 hover:text-primary">
                <Truck className="w-5 h-5 text-primary" /> WhatsApp Us
              </a>
              <Link href="/calculator">
                <button className="w-full flex items-center justify-center gap-2 mt-2 px-4 py-2 bg-primary text-primary-foreground rounded text-sm font-semibold hover:bg-primary/90 transition-colors">
                  Open Calculator <ArrowRight className="w-4 h-4" />
                </button>
              </Link>
            </div>

            {/* Trust signals */}
            <div className="border border-border rounded-xl p-5 mb-6">
              <h4 className="font-serif font-bold text-base mb-4">Why One World Van Lines?</h4>
              <div className="space-y-3 text-sm">
                {[
                  { icon: Shield, text: "Licensed, Bonded & Insured in TX" },
                  { icon: CheckCircle2, text: "No hidden fees — ever" },
                  { icon: Award, text: "Founded 2012 · Direct Carrier" },
                  { icon: Truck, text: "Direct carrier — not a broker" },
                  { icon: Phone, text: "1-hour response, Mon–Sat 7am–9pm" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-2 text-muted-foreground">
                    <Icon className="w-4 h-4 text-primary shrink-0" />
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-border rounded-xl p-6 mb-6">
              <h4 className="font-serif font-bold text-lg mb-3">Nearby Areas</h4>
              <div className="space-y-1">
                {city.nearbyAreas.map(area => {
                  const href = getAreaLink(area);
                  return (
                    <div key={area} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40 shrink-0" />
                      <Link href={href} className="text-muted-foreground hover:text-primary hover:underline transition-colors">{area}</Link>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-primary text-primary-foreground rounded-xl p-5 text-center">
              <div className="flex justify-center mb-3">
                <Shield className="w-8 h-8 text-secondary" />
              </div>
              <p className="font-semibold text-sm mb-1">Licensed · Bonded · Insured</p>
              <p className="text-xs text-primary-foreground/70">Direct carrier · Founded 2012</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA bar */}
      <section className="bg-secondary/20 border-t border-border py-10 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-serif font-bold mb-2">Ready to move in {city.name}?</h2>
          <p className="text-muted-foreground mb-6">Call now or get a free estimate online. We respond within 1 hour.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="tel:2544355877" className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-primary text-primary-foreground rounded font-semibold hover:bg-primary/90 transition-colors">
              <Phone className="w-4 h-4" /> (254) 435-5877
            </a>
            <Link href="/calculator">
              <button className="inline-flex items-center justify-center gap-2 px-7 py-3 border-2 border-primary text-primary rounded font-semibold hover:bg-primary/5 transition-colors">
                Free Online Estimate <ArrowRight className="w-4 h-4" />
              </button>
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
