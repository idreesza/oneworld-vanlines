import { useParams, Link } from "wouter";
import PublicLayout from "@/components/layout/PublicLayout";
import SeoHead from "@/components/SeoHead";
import NotFound from "@/pages/not-found";
import { MapPin, Phone, CheckCircle2, ArrowRight, Star, Truck, Shield, Award } from "lucide-react";
import MoveDatePicker from "@/components/ui/MoveDatePicker";
import { useCreateLead } from "@workspace/api-client-react";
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

const CITY_SLUGS = new Set([
  "carrollton","dallas","plano","frisco","mckinney","allen","irving","arlington",
  "richardson","garland","mesquite","denton","lewisville","grapevine","southlake",
  "austin","pflugerville","georgetown","kyle","buda","leander","euless","bedford",
  "mansfield","coppell","addison","colleyville","keller","hurst","desoto","duncanville",
  "manor","bastrop","lakeway","wimberley","houston","katy","cypress","pearland",
  "spring","conroe","tomball",
]);

function getAreaLink(area: string): string {
  const slug = area.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
  return CITY_SLUGS.has(slug) ? `/locations/${slug}` : "/areas";
}

export const cityData: Record<string, CityData> = {
  carrollton: {
    name: "Carrollton", state: "TX", isHQ: true,
    metaTitle: "Carrollton TX Movers | One World Van Lines | (660) 667-7770",
    metaDesc: "One World Van Lines — Carrollton's hometown movers. Licensed, bonded & insured. Local and long-distance moving from our Carrollton HQ. No hidden fees. Call (660) 667-7770.",
    headline: "Carrollton's Most Trusted Moving Company",
    intro: "One World Van Lines is headquartered right here in Carrollton, TX. We know every neighborhood in this city — from Josey Ranch to Old Carrollton — and we handle more local moves here than anyone.",
    body: [
      "Carrollton is a diverse, fast-growing city at the crossroads of Dallas, Denton, and Collin counties. Whether you're moving within Carrollton, relocating to another DFW city, or heading long-distance, our crews are based right here and ready to go.",
      "We serve every ZIP code in Carrollton: 75006, 75007, 75010, and 75011. Apartments near the DART Green Line? High-rise condos near I-35? Single-family homes in Prestonwood? We've moved them all.",
      "Our Carrollton customers get priority scheduling and some of our fastest response times. Call us at (660) 667-7770 and a coordinator will get back to you within the hour."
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
      { q: "How much does it cost to move in Carrollton?", a: "Most local Carrollton moves cost $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
      { q: "Are you based in Carrollton?", a: "Yes — our headquarters is at 2305 Belt Line Rd, Suite 120B, Carrollton, TX 75006. We're local and respond fast." },
    ],
  },
  dallas: {
    name: "Dallas", state: "TX",
    metaTitle: "Dallas Movers | Moving Company Dallas TX | One World Van Lines",
    metaDesc: "Top-rated Dallas movers — licensed, bonded & insured. One World Van Lines serves Uptown, Downtown, Oak Lawn, Deep Ellum, Lakewood & all Dallas neighborhoods. No hidden fees. Free estimate. (660) 667-7770.",
    headline: "Dallas Moving Company — All Neighborhoods, Every Zip Code",
    intro: "One World Van Lines serves every corner of Dallas — from Uptown high-rises and Deep Ellum lofts to Lakewood bungalows, Preston Hollow estates, and Oak Cliff homes. Licensed, bonded, insured, and transparent on pricing.",
    body: [
      "Moving in Dallas requires knowing the city — which buildings require elevator reservations and COI paperwork, which streets have parking restrictions, and how to navigate peak-hour traffic. Our crews have done thousands of Dallas moves and know every block.",
      "We've moved customers in Uptown, Highland Park, University Park, M Streets, Lakewood, Bishop Arts District, Oak Cliff, South Dallas, Lake Highlands, Deep Ellum, Knox-Henderson, Oak Lawn, Greenville Avenue, and everywhere in between.",
      "Whether you need local Dallas movers, a high-rise apartment move, a commercial office relocation, or a long-distance move from Dallas to Austin or Houston — call (660) 667-7770 for a same-day estimate."
    ],
    neighborhoods: [
      { name: "Uptown", note: "High-rise freight elevators, loading dock reservations, and COI paperwork — we handle it all before move day." },
      { name: "Deep Ellum", note: "Loft conversions with industrial freight elevators and steep concrete stairs. We bring the right equipment." },
      { name: "Oak Lawn", note: "Dense apartment complexes with limited parking and move-in windows. We schedule around your building's rules." },
      { name: "Lakewood", note: "Tree-lined streets with narrow driveways and 1940s floor plans that don't fit standard furniture paths — we know every corner." },
      { name: "Bishop Arts", note: "Charming bungalows with narrow alleys and street-parking-only access. Our crew stages smart." },
      { name: "Preston Hollow", note: "Large estate homes requiring oversized equipment and extended crew. We've done hundreds of high-value home moves here." },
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
      { q: "Who are the best movers in Dallas TX?", a: "One World Van Lines is consistently rated 4.9/5 by Dallas customers. We're licensed, bonded, and insured — a direct carrier with transparent pricing and no hidden fees." },
      { q: "How much does it cost to hire movers in Dallas?", a: "Local Dallas moves typically range from $350–$700 for a 1–2 bedroom apartment and $700–$1,500+ for a 3–4 bedroom home. Long-distance moves have binding estimates. We never charge hidden fees." },
      { q: "Do you move high-rise apartments in Uptown Dallas?", a: "Yes — Uptown, Victory Park, and Downtown high-rises are a specialty. We handle elevator reservations, COI documentation, and loading dock scheduling as part of every move." },
      { q: "Do you move pianos in Dallas?", a: "Yes. We move upright pianos, baby grands, and concert grands throughout DFW using trained specialists and proper equipment. Call (660) 667-7770 for a piano moving quote." },
    ],
  },
  plano: {
    name: "Plano", state: "TX",
    metaTitle: "Plano TX Movers | Moving Company Plano TX | One World Van Lines",
    metaDesc: "Professional movers in Plano, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving in West Plano, Legacy, and all ZIP codes. No hidden fees. (660) 667-7770.",
    headline: "Professional Movers in Plano, TX — Local & Long-Distance",
    intro: "One World Van Lines serves all of Plano — from the Legacy business corridor to West Plano master-planned communities to the apartment complexes near US-75. Fast response, transparent pricing, trained crews.",
    body: [
      "Plano is one of DFW's largest and most prosperous cities, home to corporate headquarters, master-planned neighborhoods, and a diverse population of families and young professionals constantly on the move.",
      "We handle local moves within Plano and between Plano and anywhere in DFW or Texas. Our crews know Plano's apartment buildings, high-rise corridors near Legacy Drive, and gated communities in West Plano.",
      "Plano ZIP codes served: 75023, 75024, 75025, 75026, 75074, 75075, 75093, 75094."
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
      { q: "How much do movers cost in Plano TX?", a: "Most Plano local moves cost $350–$1,200 depending on home size. We provide free, itemized estimates with no hidden fees. Call (660) 667-7770." },
    ],
  },
  frisco: {
    name: "Frisco", state: "TX",
    metaTitle: "Frisco TX Movers | Moving Company Frisco TX | One World Van Lines",
    metaDesc: "Top-rated movers in Frisco, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moves throughout Frisco. Same-day quotes. No hidden fees. (660) 667-7770.",
    headline: "Moving Company in Frisco, TX — Fast, Reliable, Transparent",
    intro: "One World Van Lines handles dozens of Frisco moves every month. America's fastest-growing city deserves movers who can keep up — and we do.",
    body: [
      "Frisco has exploded over the past decade, bringing thousands of new families and businesses to master-planned communities throughout the city. Demand for moving services is constant and high.",
      "We serve all of Frisco — from Starwood and Stonebriar to the new developments along DNT and Fields at Panther Creek. Our crews know the HOA move-in requirements, gate codes, and elevator protocols of Frisco's top communities.",
      "Whether you're arriving in Frisco from another state or relocating within the city, call (660) 667-7770 for a same-day quote."
    ],
    neighborhoods: [
      { name: "Starwood", note: "Gated community — we coordinate access and HOA move-in rules in advance." },
      { name: "Stonebriar", note: "Established community near PGA headquarters with large homes." },
      { name: "Fields", note: "New development — new construction move-in setup is a specialty." },
      { name: "The Canals at Grand Park", note: "Urban mixed-use — we handle elevator and parking coordination." },
    ],
    nearbyAreas: ["Plano", "McKinney", "Allen", "Little Elm", "The Colony", "Prosper", "Celina"],
    services: ["Local moves within Frisco", "Moves from Frisco to any DFW city", "Long-distance moves to/from Frisco", "New construction move-in setup", "Commercial office moves in Frisco", "Full packing service"],
  },
  mckinney: {
    name: "McKinney", state: "TX",
    metaTitle: "McKinney TX Movers | Moving Company McKinney TX | One World Van Lines",
    metaDesc: "Reliable movers in McKinney, TX. One World Van Lines — licensed, bonded & insured. Downtown McKinney, Craig Ranch, Tucker Hill & all ZIP codes. No hidden fees. (660) 667-7770.",
    headline: "McKinney, TX Moving Company — Historic Downtown to New Build",
    intro: "One World Van Lines moves McKinney families and businesses throughout the city — from historic downtown lofts and Adriatica Village to Craig Ranch, Tucker Hill, and new construction all over Collin County.",
    body: [
      "McKinney offers a rare combination of small-town charm and rapid growth. Its historic downtown district, diverse housing stock, and expanding business community make it one of DFW's most desirable addresses.",
      "We serve all McKinney ZIP codes: 75069, 75070, 75071, 75072. Whether you're moving into a new Lennar home in Tucker Hill or out of a downtown apartment above a restaurant, our crew handles it with care.",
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
  },
  allen: {
    name: "Allen", state: "TX",
    metaTitle: "Allen TX Movers | Moving Company Allen TX | One World Van Lines",
    metaDesc: "Trusted movers in Allen, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Allen. Free estimate. (660) 667-7770.",
    headline: "Movers in Allen, TX — Collin County Specialists",
    intro: "One World Van Lines serves Allen with the same quality crew and transparent pricing we're known for across DFW. Quick response, trained movers, real estimates.",
    body: [
      "Allen, Texas is one of the most desirable cities in Collin County, consistently ranked among the best places to live in America. Located along US-75 (Central Expressway) with access to SH-121 (Sam Rayburn Tollway), Allen connects easily to Plano, Frisco, McKinney, and the greater DFW metroplex.",
      "Allen is one of DFW's most family-friendly cities, growing fast — and so is our schedule in Allen. We move homes, apartments, and offices throughout the city, serving every Allen ISD neighborhood across ZIP codes 75002 and 75013.",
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
      { q: "How much do movers cost in Allen, TX?", a: "Most local Allen moves run $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees. Call (660) 667-7770 or get an instant quote online." },
      { q: "How long does an Allen to Plano or Frisco move take?", a: "Allen to Plano is about 10 minutes south on US-75 and Allen to Frisco about 15 minutes west on SH-121, so most are same-day moves — typically 3–6 hours depending on home size and access." },
    ],
  },
  irving: {
    name: "Irving", state: "TX",
    metaTitle: "Irving TX Movers | Moving Company Irving TX | One World Van Lines",
    metaDesc: "Professional movers in Irving, TX — Las Colinas, DFW Airport area & beyond. One World Van Lines: licensed, bonded & insured. No hidden fees. (660) 667-7770.",
    headline: "Irving TX Moving Company — Las Colinas & Corporate Relocation",
    intro: "Irving is one of DFW's most connected cities — corporate headquarters, international airport access, and the Las Colinas urban center. One World Van Lines handles corporate and residential moves throughout.",
    body: [
      "Irving, Texas is home to Las Colinas — one of the most significant business and residential districts in North Texas — as well as DFW International Airport, making it a major hub for both corporate relocations and residential moves.",
      "Irving's corporate corridor along SH-114 and Las Colinas Boulevard is home to dozens of Fortune 500 company offices. Our commercial moving team specializes in office relocations for Irving businesses — from small office suites to full-floor corporate moves — with evening and weekend scheduling to minimize business disruption.",
      "We serve all Irving ZIP codes: 75038, 75039, 75061, 75062, and 75063.",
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
      { q: "Do you handle corporate office moves in Las Colinas?", a: "Yes — office relocation in Las Colinas and along the SH-114 corridor is a specialty. We schedule evenings and weekends to minimize downtime and handle everything from small suites to full-floor moves. Call (660) 667-7770." },
      { q: "How much do movers cost in Irving, TX?", a: "Local Irving moves typically run $350–$700 for a 1–2 bedroom apartment and $700–$1,500 for a 3–4 bedroom home. We give free, itemized estimates with no hidden fees." },
    ],
  },
  "fort-worth": {
    name: "Fort Worth", state: "TX",
    metaTitle: "Fort Worth TX Movers | Moving Company Fort Worth | One World Van Lines",
    metaDesc: "Top-rated Fort Worth movers — licensed, bonded & insured. One World Van Lines serves Cultural District, Sundance Square, TCU area & all Fort Worth neighborhoods. (660) 667-7770.",
    headline: "Fort Worth Movers — Cowtown's Most Professional Moving Company",
    intro: "One World Van Lines brings the same premium moving experience to Fort Worth. From the Cultural District to Sundance Square to Magnolia Avenue — trained crews, honest pricing, no surprises.",
    body: [
      "Fort Worth has its own distinct identity within DFW — and its own moving needs. The city's mix of historic neighborhoods, new suburban development, and commercial expansion keeps our crews busy year-round.",
      "We serve all Fort Worth ZIP codes. Whether you're moving to a new home in Aledo, a condo near Magnolia Avenue, or relocating your business from downtown, we have the crew and equipment to get it done.",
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
  },
  arlington: {
    name: "Arlington", state: "TX",
    metaTitle: "Arlington TX Movers | Moving Company Arlington TX | One World Van Lines",
    metaDesc: "Reliable movers in Arlington, TX — AT&T Stadium area, UT Arlington & beyond. One World Van Lines: licensed, bonded & insured. No hidden fees. (660) 667-7770.",
    headline: "Arlington TX Moving Company — Between Dallas and Fort Worth",
    intro: "One World Van Lines serves Arlington with reliable, professional crews. Midway between Dallas and Fort Worth, we cover all of Arlington's neighborhoods — from Globe Life Field to UT Arlington to the quiet eastern suburbs.",
    body: [
      "Arlington is one of the largest cities in DFW — a city that spans from the entertainment district near Globe Life Field and AT&T Stadium to quiet residential suburbs in its eastern and southern reaches.",
      "We handle Arlington moves with the same standards we bring to every job: on time, careful, and transparent about pricing.",
    ],
    nearbyAreas: ["Grand Prairie", "Mansfield", "Irving", "Fort Worth", "Euless", "Bedford"],
    services: ["Local Arlington moves", "Apartment moves near UT Arlington", "Long-distance moves from Arlington", "Commercial office moves", "Sports district area moves"],
  },
  richardson: {
    name: "Richardson", state: "TX",
    metaTitle: "Richardson TX Movers | Moving Company Richardson TX | One World Van Lines",
    metaDesc: "Professional movers in Richardson, TX — Telecom Corridor, UTD area & all neighborhoods. One World Van Lines: licensed, bonded & insured. Free estimate. (660) 667-7770.",
    headline: "Richardson TX Movers — Telecom Corridor & Beyond",
    intro: "One World Van Lines serves all of Richardson — from the Telecom Corridor tech campuses to UTD student housing to established neighborhoods like Arapaho Estates and Sherrill Park.",
    body: [
      "Richardson is home to one of the highest concentrations of technology companies in Texas. Employee relocations, apartment moves near UTD, and family home moves keep our crews busy year-round.",
      "We serve all Richardson ZIP codes: 75080, 75081, 75082, 75083.",
    ],
    nearbyAreas: ["Plano", "Garland", "Dallas", "Allen", "McKinney"],
    services: ["Local Richardson moves", "Telecom Corridor office relocations", "UTD-area apartment moves", "Long-distance moves from Richardson"],
    zipCodes: ["75080", "75081", "75082", "75083"],
  },
  garland: {
    name: "Garland", state: "TX",
    metaTitle: "Garland TX Movers | Moving Company Garland TX | One World Van Lines",
    metaDesc: "Trusted movers in Garland, TX. One World Van Lines — licensed, bonded & insured. Residential, apartment & commercial moving throughout Garland. (660) 667-7770.",
    headline: "Garland TX Moving Company — Local & Long-Distance Movers",
    intro: "One World Van Lines serves all of Garland with professional, transparent moving services. Whether you're moving within Garland or heading to another DFW city, our trained crews are ready.",
    body: [
      "Garland is a large, diverse city east of Dallas with a mix of single-family homes, apartment communities, and commercial properties.",
      "We serve all Garland ZIP codes including 75040, 75041, 75042, 75043, 75044, 75045.",
    ],
    nearbyAreas: ["Richardson", "Dallas", "Mesquite", "Rowlett", "Sachse"],
    services: ["Local Garland moves", "Apartment moves in Garland", "Long-distance from Garland", "Office and commercial relocation"],
    zipCodes: ["75040", "75041", "75042", "75043", "75044"],
  },
  mesquite: {
    name: "Mesquite", state: "TX",
    metaTitle: "Mesquite TX Movers | Moving Company Mesquite TX | One World Van Lines",
    metaDesc: "Reliable movers in Mesquite, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Mesquite. Free estimate. (660) 667-7770.",
    headline: "Mesquite TX Moving Company — Trusted Local Movers",
    intro: "One World Van Lines serves Mesquite with the same quality and transparency we bring to all of DFW. Fast response, no hidden fees, trained crews.",
    body: [
      "Mesquite is a family-friendly city southeast of Dallas with established neighborhoods and growing suburban communities.",
      "ZIP codes served: 75149, 75150.",
    ],
    nearbyAreas: ["Garland", "Balch Springs", "Rowlett", "Dallas", "Sunnyvale"],
    services: ["Local Mesquite moves", "Apartment moves", "Long-distance from Mesquite", "Office relocation"],
    zipCodes: ["75149", "75150"],
  },
  denton: {
    name: "Denton", state: "TX",
    metaTitle: "Denton TX Movers | Moving Company Denton TX | One World Van Lines",
    metaDesc: "Professional movers in Denton, TX — UNT, TWU & all Denton neighborhoods. One World Van Lines: licensed, bonded & insured. No hidden fees. (660) 667-7770.",
    headline: "Denton TX Moving Company — UNT Area & Beyond",
    intro: "One World Van Lines serves all of Denton — from university housing near UNT and TWU to Robson Ranch and growing suburban developments on the south side.",
    body: [
      "Denton is a college town with a vibrant arts scene and rapidly growing population. Student moves, family moves, and corporate relocations keep our schedule full year-round.",
      "We serve all Denton ZIP codes: 76201, 76205, 76207, 76208, 76209, 76210.",
    ],
    nearbyAreas: ["Lewisville", "Flower Mound", "Corinth", "Highland Village", "Little Elm"],
    services: ["UNT and TWU area student moves", "Local Denton moves", "Long-distance from Denton", "Senior move management (Robson Ranch area)"],
    zipCodes: ["76201", "76205", "76207", "76208", "76210"],
  },
  lewisville: {
    name: "Lewisville", state: "TX",
    metaTitle: "Lewisville TX Movers | Moving Company Lewisville TX | One World Van Lines",
    metaDesc: "Trusted movers in Lewisville, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving in Lewisville and all surrounding cities. (660) 667-7770.",
    headline: "Lewisville TX Movers — Local & Long-Distance Moving",
    intro: "One World Van Lines serves all of Lewisville with professional, transparent moving services. A quick trip from Carrollton — we know Lewisville neighborhoods inside and out.",
    body: [
      "Lewisville is a growing city at the north end of DFW, known for its lake, diverse dining scene, and family-friendly neighborhoods.",
      "ZIP codes served: 75019, 75029, 75056, 75057, 75067, 75077.",
    ],
    nearbyAreas: ["Carrollton", "Flower Mound", "Highland Village", "Coppell", "The Colony", "Denton"],
    services: ["Local Lewisville moves", "Lakeside area apartment moves", "Long-distance from Lewisville", "Office relocation"],
    zipCodes: ["75019", "75029", "75057", "75067"],
  },
  "flower-mound": {
    name: "Flower Mound", state: "TX",
    metaTitle: "Flower Mound TX Movers | Moving Company Flower Mound | One World Van Lines",
    metaDesc: "Professional movers in Flower Mound, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving in all Flower Mound communities. (660) 667-7770.",
    headline: "Flower Mound TX Moving Company — Trusted by Local Families",
    intro: "One World Van Lines serves Flower Mound with professional, white-glove service. One of DFW's most affluent suburbs, Flower Mound moves require experienced movers who handle high-value homes with care.",
    body: [
      "Flower Mound is consistently ranked among the best places to live in Texas, with large homes, top schools, and a strong sense of community.",
      "ZIP codes served: 75022, 75028.",
    ],
    nearbyAreas: ["Lewisville", "Highland Village", "Coppell", "Grapevine", "Carrollton"],
    services: ["Local Flower Mound moves", "High-value home moves", "Long-distance from Flower Mound", "Full packing service"],
    zipCodes: ["75022", "75028"],
  },
  grapevine: {
    name: "Grapevine", state: "TX",
    metaTitle: "Grapevine TX Movers | Moving Company Grapevine TX | One World Van Lines",
    metaDesc: "Reliable movers in Grapevine, TX — near DFW Airport & Main Street. One World Van Lines: licensed, bonded & insured. No hidden fees. (660) 667-7770.",
    headline: "Grapevine TX Moving Company — Near DFW Airport",
    intro: "One World Van Lines serves Grapevine with reliable, professional moving services. Near DFW International Airport with a charming historic district — we know every part of this city.",
    body: [
      "Grapevine's location near DFW Airport makes it a hub for corporate relocations. Its historic downtown and Lake Grapevine area attract families from across Texas.",
      "ZIP codes served: 76051, 76092.",
    ],
    nearbyAreas: ["Coppell", "Flower Mound", "Southlake", "Colleyville", "Irving"],
    services: ["Local Grapevine moves", "Corporate relocation near DFW Airport", "Historic district home moves", "Long-distance from Grapevine"],
    zipCodes: ["76051", "76092"],
  },
  southlake: {
    name: "Southlake", state: "TX",
    metaTitle: "Southlake TX Movers | Moving Company Southlake TX | One World Van Lines",
    metaDesc: "White-glove movers in Southlake, TX. One World Van Lines — licensed, bonded & insured. High-value home moving in Southlake Town Square area & all neighborhoods. (660) 667-7770.",
    headline: "Southlake TX Moving Company — White-Glove Movers for Luxury Homes",
    intro: "One World Van Lines specializes in the high-value home moves that Southlake requires. With custom estates, luxury furnishings, and premium finishes throughout, every Southlake move demands our white-glove treatment.",
    body: [
      "Southlake is one of the wealthiest communities in North Texas, known for Carroll ISD schools and the Southlake Town Square. Our crew treats every home — and everything in it — with the care it deserves.",
      "ZIP codes served: 76092.",
    ],
    nearbyAreas: ["Grapevine", "Colleyville", "Keller", "Trophy Club", "Westlake"],
    services: ["Luxury home moves in Southlake", "Estate moves with white-glove care", "Fine art and antique moving", "Long-distance from Southlake"],
    zipCodes: ["76092"],
  },
  "grand-prairie": {
    name: "Grand Prairie", state: "TX",
    metaTitle: "Grand Prairie TX Movers | Moving Company Grand Prairie | One World Van Lines",
    metaDesc: "Trusted movers in Grand Prairie, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Grand Prairie. (660) 667-7770.",
    headline: "Grand Prairie TX Moving Company — Dallas–Fort Worth Corridor",
    intro: "One World Van Lines serves all of Grand Prairie — from the entertainment district near South Grand Prairie to the growing residential neighborhoods throughout the city.",
    body: [
      "Grand Prairie, Texas stretches across the heart of the Dallas–Fort Worth metroplex, uniquely positioned between Dallas, Arlington, and Irving along I-30 and SH-161 (President George Bush Turnpike). This central location makes it one of the most connected cities in DFW.",
      "From the entertainment district near EpicCentral and Lone Star Park to the growing master-planned communities of far south Grand Prairie, our crews serve the entire city. We handle homes, apartments, and offices across ZIP codes 75050, 75051, 75052, and 75054.",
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
      { q: "How much do movers cost in Grand Prairie, TX?", a: "Local Grand Prairie moves typically run $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees. Call (660) 667-7770." },
      { q: "Do you move between Grand Prairie, Arlington, and Dallas?", a: "Yes — Grand Prairie sits right between Arlington and Dallas along I-30, so these are short same-day moves we handle constantly." },
    ],
  },
  austin: {
    name: "Austin", state: "TX",
    metaTitle: "Austin TX Movers | Moving Company Austin TX | One World Van Lines",
    metaDesc: "Top-rated Austin movers & DFW-to-Austin long-distance specialists. One World Van Lines — licensed, bonded & insured. Domain, SoCo, Cedar Park & all of Austin. (660) 667-7770.",
    headline: "Austin Moving Company — Local & Long-Distance from DFW",
    intro: "One World Van Lines serves Greater Austin locally and handles the DFW-to-Austin corridor — one of the most common long-distance routes in Texas. Trusted by hundreds of Austin-area families.",
    body: [
      "Austin is Texas's second-fastest-growing metro, and the DFW-to-Austin route is one of our busiest. Whether you're relocating for a tech job, moving your family to the Hill Country, or heading to Round Rock, we've done this run hundreds of times.",
      "We also handle local moves within Austin and Greater Austin — from South Congress condos to the Domain apartments to suburban homes in Cedar Park and Round Rock.",
      "Austin-area ZIP codes served: all of Travis, Williamson, and Hays counties."
    ],
    neighborhoods: [
      { name: "South Congress (SoCo)", note: "Trendy neighborhood with parking-limited streets — we manage the logistics." },
      { name: "The Domain / North Austin", note: "Tech company hub with high-rise apartments and frequent corporate relocations." },
      { name: "Downtown Austin", note: "High-rises and condos near Congress Ave — elevator and COI coordination included." },
      { name: "East Austin", note: "Converted industrial spaces and bungalows — we've moved hundreds here." },
      { name: "Zilker / Barton Hills", note: "Hilly terrain with narrow roads — our drivers know the routes." },
      { name: "Mueller", note: "Urban neighborhood with tight parking and elevator-required buildings." },
    ],
    nearbyAreas: ["Round Rock", "Cedar Park", "Pflugerville", "Georgetown", "Kyle", "Buda", "Leander"],
    services: ["DFW-to-Austin long-distance moves (dedicated truck, no shared loads)", "Local Austin moves", "Austin apartment and condo moves", "Domain and North Austin moves", "South Austin and SoCo moves", "Corporate relocation to Austin", "Piano and specialty item moving in Austin"],
    faqs: [
      { q: "Do you move from Dallas to Austin?", a: "Yes — the DFW-to-Austin route is one of our most common. We use dedicated trucks (no shared loads) with GPS tracking and guaranteed delivery windows. Call (660) 667-7770." },
      { q: "How long does a Dallas to Austin move take?", a: "The DFW-to-Austin move is typically a 1-day move. Our crew loads in DFW in the morning and delivers to Austin the same day in most cases." },
    ],
  },
  "round-rock": {
    name: "Round Rock", state: "TX",
    metaTitle: "Round Rock TX Movers | Moving Company Round Rock TX | One World Van Lines",
    metaDesc: "Professional movers in Round Rock, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving in Round Rock and all Greater Austin cities. (660) 667-7770.",
    headline: "Round Rock TX Moving Company — Greater Austin Movers",
    intro: "One World Van Lines serves Round Rock as part of our Greater Austin coverage. Whether you're moving locally in Round Rock or heading to DFW or beyond, our crews are ready.",
    body: [
      "Round Rock is one of the fastest-growing cities in Texas, home to Dell Technologies and a growing tech and healthcare sector. Employee and family relocations happen year-round.",
    ],
    nearbyAreas: ["Cedar Park", "Pflugerville", "Georgetown", "Austin", "Leander"],
    services: ["Local Round Rock moves", "DFW-to-Round Rock long-distance moves", "Corporate relocation (Dell, tech companies)", "Apartment and new construction moves"],
  },
  "cedar-park": {
    name: "Cedar Park", state: "TX",
    metaTitle: "Cedar Park TX Movers | Moving Company Cedar Park TX | One World Van Lines",
    metaDesc: "Trusted movers in Cedar Park, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Cedar Park and Greater Austin. (660) 667-7770.",
    headline: "Cedar Park TX Moving Company — Northwest Austin Movers",
    intro: "One World Van Lines serves Cedar Park and the entire northwest Austin corridor. One of the fastest-growing suburbs in the country, Cedar Park sees constant moving activity.",
    body: [
      "Cedar Park, Texas is one of the fastest-growing suburbs in the country, located in southern Williamson County along US-183 and the 183A Toll Road northwest of Austin. Its top-rated Leander ISD schools, family neighborhoods, and proximity to Austin's tech corridor make it a magnet for relocating families.",
      "Cedar Park's rapid growth has brought thousands of new homes and apartment communities. We handle new construction move-ins, local moves within Cedar Park, and long-distance moves to DFW and beyond. We serve ZIP codes 78613 and 78630.",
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
      { q: "Do you move from Dallas to Cedar Park?", a: "Yes — the DFW-to-Cedar Park route is one of our regular long-distance runs. We use dedicated trucks (no shared loads) with guaranteed delivery windows. Call (660) 667-7770." },
      { q: "How much do movers cost in Cedar Park, TX?", a: "Local Cedar Park moves typically run $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We give free, itemized estimates with no hidden fees." },
    ],
  },
  pflugerville: {
    name: "Pflugerville", state: "TX",
    metaTitle: "Pflugerville TX Movers | Moving Company Pflugerville TX | One World Van Lines",
    metaDesc: "Reliable movers in Pflugerville, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving in Pflugerville and all of Greater Austin. (660) 667-7770.",
    headline: "Pflugerville TX Moving Company — Northeast Austin Suburb Movers",
    intro: "One World Van Lines serves Pflugerville with professional moving services. Convenient location northeast of Austin with growing master-planned communities.",
    body: [
      "Pflugerville, Texas sits just northeast of Austin in Travis County, along SH-130 and I-35, offering easy access to downtown Austin, Round Rock, and the broader tech corridor. Affordable homes, excellent schools, and Lake Pflugerville have made it one of Central Texas's fastest-growing suburbs.",
      "Pflugerville has grown dramatically in recent years, attracting families and tech workers. We handle new subdivision move-ins, local moves within Pflugerville, apartment relocations, and long-distance moves to and from DFW. We serve ZIP codes 78660 and 78691.",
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
      { q: "How much do movers cost in Pflugerville, TX?", a: "Local Pflugerville moves typically run $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees. Call (660) 667-7770." },
      { q: "Do you move from Dallas to Pflugerville?", a: "Yes — we run the DFW-to-Pflugerville route regularly using dedicated trucks (no shared loads) with guaranteed delivery windows." },
    ],
  },
  georgetown: {
    name: "Georgetown", state: "TX",
    metaTitle: "Georgetown TX Movers | Moving Company Georgetown TX | One World Van Lines",
    metaDesc: "Professional movers in Georgetown, TX — historic square & Sun City. One World Van Lines: licensed, bonded & insured. (660) 667-7770.",
    headline: "Georgetown TX Moving Company — Historic Square to Sun City",
    intro: "One World Van Lines serves all of Georgetown — from the historic courthouse square to Sun City Texas and the growing northern communities near I-35.",
    body: [
      "Georgetown is consistently ranked among the fastest-growing cities in the US. Its mix of historic homes, Sun City retiree community, and new developments keeps our crews busy.",
    ],
    nearbyAreas: ["Round Rock", "Cedar Park", "Leander", "Austin", "Jarrell"],
    services: ["Local Georgetown moves", "Sun City retirement moves", "New build move-ins", "DFW-to-Georgetown long-distance"],
  },
  kyle: {
    name: "Kyle", state: "TX",
    metaTitle: "Kyle TX Movers | Moving Company Kyle TX | One World Van Lines",
    metaDesc: "Trusted movers in Kyle, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving in Kyle and all of Hays County. (660) 667-7770.",
    headline: "Kyle TX Moving Company — South Austin Suburb Movers",
    intro: "One World Van Lines serves Kyle and the entire south Austin corridor. Rapid growth south of Austin along I-35 makes Kyle one of our busiest Greater Austin destinations.",
    body: [
      "Kyle has grown from a small town to one of Texas's top ten fastest-growing cities. New subdivisions and apartment communities attract buyers from across the state.",
    ],
    nearbyAreas: ["Buda", "Austin", "San Marcos", "Wimberley", "Hays"],
    services: ["Local Kyle moves", "New subdivision move-ins", "DFW-to-Kyle long-distance", "Apartment moves"],
  },
  buda: {
    name: "Buda", state: "TX",
    metaTitle: "Buda TX Movers | Moving Company Buda TX | One World Van Lines",
    metaDesc: "Reliable movers in Buda, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving in Buda and Hays County. Free estimate. (660) 667-7770.",
    headline: "Buda TX Moving Company — Hays County Movers",
    intro: "One World Van Lines serves Buda and all of Hays County. Just south of Austin on I-35, Buda has become one of the fastest-growing communities in Central Texas.",
    body: [
      "Buda's small-town feel and proximity to Austin make it a top destination for families relocating from across Texas.",
    ],
    nearbyAreas: ["Kyle", "Austin", "San Marcos", "Wimberley"],
    services: ["Local Buda moves", "DFW-to-Buda long-distance", "New home move-ins", "Apartment moves"],
  },
  leander: {
    name: "Leander", state: "TX",
    metaTitle: "Leander TX Movers | Moving Company Leander TX | One World Van Lines",
    metaDesc: "Professional movers in Leander, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Leander and northwest Austin. (660) 667-7770.",
    headline: "Leander TX Moving Company — Northwest Austin Growth Corridor",
    intro: "One World Van Lines serves Leander and the northwest Austin growth corridor. One of the fastest-growing cities in Texas, Leander sees constant moving demand from new residents.",
    body: [
      "Leander's booming residential development along the Toll 183A corridor has made it a major destination for families relocating from DFW and beyond.",
    ],
    nearbyAreas: ["Cedar Park", "Round Rock", "Georgetown", "Austin"],
    services: ["Local Leander moves", "DFW-to-Leander long-distance", "New construction move-ins", "Apartment moves"],
  },
  euless: {
    name: "Euless", state: "TX",
    metaTitle: "Euless Movers | Moving Company Euless TX | One World Van Lines",
    metaDesc: "Professional Euless movers — licensed, bonded & insured. One World Van Lines serves Euless and the HEB area near DFW Airport. Local & long-distance. (660) 667-7770.",
    headline: "Euless TX Moving Company — HEB & DFW Airport Area Movers",
    intro: "One World Van Lines serves Euless and the Hurst-Euless-Bedford (HEB) area, right next to DFW International Airport. We handle apartment, condo, and family moves throughout this busy mid-cities corridor.",
    body: [
      "Euless sits at the center of the Metroplex near DFW Airport, making it a hub for relocating professionals and families. Our crews know the apartment communities and neighborhoods throughout the HEB area.",
      "From quick local moves to long-distance relocations, we're licensed, insured, and upfront about pricing — no hidden fees.",
    ],
    nearbyAreas: ["Hurst", "Bedford", "Grapevine", "Irving", "Colleyville", "North Richland Hills"],
    services: ["Local Euless moves", "Apartment and condo moves", "DFW Airport area relocations", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["76039", "76040"],
    faqs: [
      { q: "How much do movers cost in Euless?", a: "Local Euless moves typically run $350–$700 for a 1–2 bedroom apartment and $700–$1,400 for a 3–4 bedroom home, with free itemized estimates and no hidden fees." },
    ],
  },
  bedford: {
    name: "Bedford", state: "TX",
    metaTitle: "Bedford Movers | Moving Company Bedford TX | One World Van Lines",
    metaDesc: "Reliable Bedford movers — licensed, bonded & insured. One World Van Lines serves Bedford and the HEB area. Local and long-distance moving. Free estimate. (660) 667-7770.",
    headline: "Bedford TX Moving Company — HEB Area Movers",
    intro: "One World Van Lines serves Bedford and the Hurst-Euless-Bedford area in the heart of the Mid-Cities. We handle family homes, apartments, and offices throughout this established Tarrant County community.",
    body: [
      "Bedford's central location between Dallas and Fort Worth makes it convenient for families and professionals across the Metroplex. Our crews cover every neighborhood in the HEB area.",
      "Local move or long-distance relocation, we show up on time, protect your belongings, and quote transparent pricing with no hidden fees.",
    ],
    nearbyAreas: ["Hurst", "Euless", "Colleyville", "North Richland Hills", "Grapevine", "Arlington"],
    services: ["Local Bedford moves", "Apartment and condo moves", "Office and commercial relocation", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["76021", "76022"],
    faqs: [
      { q: "How much does it cost to move in Bedford?", a: "Most local Bedford moves cost $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  mansfield: {
    name: "Mansfield", state: "TX",
    metaTitle: "Mansfield Movers | Moving Company Mansfield TX | One World Van Lines",
    metaDesc: "Trusted Mansfield movers — licensed, bonded & insured. One World Van Lines serves Mansfield and south Tarrant County. Local & long-distance moving. (660) 667-7770.",
    headline: "Mansfield TX Moving Company — South Metroplex Movers",
    intro: "One World Van Lines serves Mansfield and the fast-growing southern edge of the Metroplex. From new master-planned neighborhoods to established family homes, our crews handle every move with care.",
    body: [
      "Mansfield has grown rapidly thanks to its top-rated schools and family-friendly neighborhoods. Our crews coordinate HOA move-in rules and gated community access ahead of time.",
      "Whether you're moving within Mansfield, to another DFW city, or out of state, we're licensed, insured, and transparent on pricing.",
    ],
    nearbyAreas: ["Arlington", "Grand Prairie", "Cedar Hill", "Midlothian", "Burleson", "Fort Worth"],
    services: ["Local Mansfield moves", "New construction and HOA move-ins", "Family and estate home moves", "Long-distance moves", "Full packing and unpacking", "Piano and specialty item moving"],
    zipCodes: ["76063"],
    faqs: [
      { q: "How much do movers cost in Mansfield?", a: "Local Mansfield moves typically run $350–$700 for a 1–2 bedroom and $700–$1,500+ for a 3–4 bedroom home, with free itemized estimates and no hidden fees." },
    ],
  },
  coppell: {
    name: "Coppell", state: "TX",
    metaTitle: "Coppell Movers | Moving Company Coppell TX | One World Van Lines",
    metaDesc: "Professional Coppell movers — licensed, bonded & insured. One World Van Lines serves Coppell near DFW Airport. Local and long-distance moving. (660) 667-7770.",
    headline: "Coppell TX Moving Company — DFW Airport Area Movers",
    intro: "One World Van Lines serves Coppell, one of DFW's most desirable suburbs right beside DFW International Airport. From established family neighborhoods to executive homes, our crews handle high-value moves with white-glove care.",
    body: [
      "Coppell is known for its excellent schools, tree-lined neighborhoods, and quick airport access — a top choice for relocating executives and families. We coordinate HOA rules and gate access in advance.",
      "Local move or long-distance relocation, our crews are licensed, insured, and transparent on pricing with no hidden fees.",
    ],
    nearbyAreas: ["Irving", "Carrollton", "Lewisville", "Grapevine", "Flower Mound", "Las Colinas"],
    services: ["Local Coppell moves", "Executive and estate home moves", "White-glove furniture handling", "DFW Airport area relocations", "Long-distance moves", "Full packing and unpacking"],
    zipCodes: ["75019"],
    faqs: [
      { q: "Do you serve executive relocations in Coppell?", a: "Yes. We handle corporate and executive relocations throughout Coppell with white-glove care, full packing services, and coordination of HOA and gated community access." },
    ],
  },
  addison: {
    name: "Addison", state: "TX",
    metaTitle: "Addison Movers | Moving Company Addison TX | One World Van Lines",
    metaDesc: "Top-rated Addison movers — licensed, bonded & insured. One World Van Lines serves Addison's apartments, condos & businesses in north Dallas. Free estimate. (660) 667-7770.",
    headline: "Addison TX Moving Company — North Dallas Movers",
    intro: "One World Van Lines serves Addison, the dense, vibrant town in north Dallas known for its restaurants, apartments, and corporate offices. Just minutes from our Carrollton HQ, Addison is one of our fastest-response areas.",
    body: [
      "Addison packs apartments, high-rise condos, and corporate campuses into a compact area, which means tight parking, elevator coordination, and busy move-in schedules. Our crews handle it all daily.",
      "Whether it's an apartment move near Addison Circle, a condo, or an office relocation, we're licensed, insured, and transparent on pricing — and we respond fast.",
    ],
    nearbyAreas: ["Carrollton", "Farmers Branch", "Dallas", "Plano", "Richardson", "Coppell"],
    services: ["Local Addison moves", "Apartment and high-rise condo moves (elevator/COI coordination)", "Office and commercial relocation", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["75001"],
    faqs: [
      { q: "Do you move apartments and high-rises in Addison?", a: "Yes — apartment and high-rise condo moves are a specialty in Addison. We handle elevator reservations, COI paperwork, and tight parking coordination as part of every move." },
      { q: "How fast can you move me in Addison?", a: "Addison is minutes from our Carrollton headquarters, so we offer some of our fastest response times — often same-day or next-day depending on availability. Call (660) 667-7770." },
    ],
  },
  "san-marcos": {
    name: "San Marcos", state: "TX",
    metaTitle: "San Marcos Movers | Moving Company San Marcos TX | One World Van Lines",
    metaDesc: "Reliable San Marcos movers — licensed, bonded & insured. One World Van Lines serves San Marcos, Texas State University & Hays County. Local & long-distance. (660) 667-7770.",
    headline: "San Marcos TX Moving Company — Hays County & University Movers",
    intro: "One World Van Lines serves San Marcos, the fast-growing Hays County city halfway between Austin and San Antonio. Home to Texas State University, San Marcos sees constant student, family, and apartment moving demand.",
    body: [
      "San Marcos blends a busy university community with rapid residential growth along the I-35 corridor. Our crews handle student apartment turnovers, family moves, and long-distance relocations alike.",
      "Whether you're moving near Texas State, into a new subdivision, or across state lines, we're licensed, insured, and transparent on pricing.",
    ],
    nearbyAreas: ["Kyle", "Buda", "New Braunfels", "Wimberley", "Austin", "Seguin"],
    services: ["Local San Marcos moves", "Student and apartment moves", "Family home moves", "DFW-to-San Marcos long-distance", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["78666"],
    faqs: [
      { q: "Do you handle student moves near Texas State University?", a: "Yes. We regularly handle student apartment and dorm-area moves in San Marcos, including quick turnovers around the academic calendar. Call (660) 667-7770 to book your date." },
    ],
  },
  "new-braunfels": {
    name: "New Braunfels", state: "TX",
    metaTitle: "New Braunfels Movers | Moving Company New Braunfels TX | One World Van Lines",
    metaDesc: "Professional New Braunfels movers — licensed, bonded & insured. One World Van Lines serves New Braunfels and Comal County. Local and long-distance moving. (660) 667-7770.",
    headline: "New Braunfels TX Moving Company — Comal County Movers",
    intro: "One World Van Lines serves New Braunfels and Comal County, the historic, fast-growing city between Austin and San Antonio. From riverfront neighborhoods to new subdivisions, our crews handle every move with care.",
    body: [
      "New Braunfels is one of the fastest-growing cities in Texas, drawing families and retirees with its rivers, charm, and central location. Our crews cover neighborhoods throughout the I-35 corridor and out toward Canyon Lake.",
      "Local move or long-distance relocation, we're licensed, insured, and transparent on pricing — no hidden fees.",
    ],
    nearbyAreas: ["San Marcos", "Seguin", "Canyon Lake", "Schertz", "San Antonio", "Kyle"],
    services: ["Local New Braunfels moves", "Family and retiree relocations", "New subdivision move-ins", "DFW-to-New Braunfels long-distance", "Full packing and unpacking", "Apartment moves"],
    zipCodes: ["78130", "78132"],
    faqs: [
      { q: "How much do movers cost in New Braunfels?", a: "Local New Braunfels moves typically run $350–$700 for a 1–2 bedroom and $700–$1,500+ for a 3–4 bedroom home, with free itemized estimates and no hidden fees." },
    ],
  },
  colleyville: {
    name: "Colleyville", state: "TX",
    metaTitle: "Colleyville TX Movers | Moving Company Colleyville | One World Van Lines",
    metaDesc: "White-glove movers in Colleyville, TX. One World Van Lines — licensed, bonded & insured. Luxury home moving in Colleyville and all of Tarrant County. (660) 667-7770.",
    headline: "Colleyville TX Moving Company — Luxury Home Movers",
    intro: "One World Van Lines serves Colleyville with the white-glove moving service this upscale community demands. Large homes, high-value furnishings, and strict HOA requirements — we handle it all.",
    body: [
      "Colleyville is one of the most affluent cities in Tarrant County, known for its estate homes, top-rated schools, and tree-lined neighborhoods. Every move here requires careful planning and experienced crews.",
      "We coordinate HOA move-in rules, gate access, and tight scheduling windows. Whether you're moving within Colleyville or arriving from another state, our crew treats your home and belongings with the respect they deserve.",
    ],
    neighborhoods: [
      { name: "Colleyville Woods", note: "Established luxury neighborhood with large lots and mature trees — careful truck access planning required." },
      { name: "Hilltop", note: "Hilly terrain with winding streets — our drivers know the best routes for oversized trucks." },
    ],
    nearbyAreas: ["Grapevine", "Southlake", "Keller", "Bedford", "Euless", "Hurst"],
    services: ["Luxury home moves in Colleyville", "Estate and white-glove moving", "Long-distance moves to/from Colleyville", "Full packing and unpacking", "HOA move-in coordination"],
    zipCodes: ["76034"],
    faqs: [
      { q: "How much do movers cost in Colleyville?", a: "Colleyville luxury home moves typically range from $700–$1,500+ for a 3–4 bedroom estate, with white-glove service available. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  keller: {
    name: "Keller", state: "TX",
    metaTitle: "Keller TX Movers | Moving Company Keller TX | One World Van Lines",
    metaDesc: "Trusted movers in Keller, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Keller and Tarrant County. (660) 667-7770.",
    headline: "Keller TX Moving Company — Tarrant County Movers",
    intro: "One World Van Lines serves Keller with reliable, professional moving services. One of the most desirable suburbs in Tarrant County, Keller deserves movers who match its quality.",
    body: [
      "Keller is consistently ranked among the best places to live in Texas, with excellent schools, parks, and a strong community feel. Our crews handle Keller moves with the same care we bring to every job.",
      "From established neighborhoods to new developments near the Alliance area, we know Keller's streets and move requirements. Call (660) 667-7770 for a free estimate.",
    ],
    nearbyAreas: ["Colleyville", "Southlake", "North Richland Hills", "Fort Worth", "Hurst", "Bedford"],
    services: ["Local Keller moves", "New construction move-ins", "Family home moves", "Long-distance moves", "Full packing and unpacking"],
    zipCodes: ["76244", "76248", "76262"],
    faqs: [
      { q: "How much does it cost to move in Keller?", a: "Local Keller moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400+ for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  hurst: {
    name: "Hurst", state: "TX",
    metaTitle: "Hurst TX Movers | Moving Company Hurst TX | One World Van Lines",
    metaDesc: "Reliable movers in Hurst, TX — HEB area. One World Van Lines: licensed, bonded & insured. Local and long-distance moving throughout Hurst. (660) 667-7770.",
    headline: "Hurst TX Moving Company — HEB Area Movers",
    intro: "One World Van Lines serves Hurst and the Hurst-Euless-Bedford (HEB) area in the heart of the Mid-Cities. We handle family homes, apartments, and offices throughout this established Tarrant County community.",
    body: [
      "Hurst is centrally located between Dallas and Fort Worth, making it convenient for families and professionals across the Metroplex. Our crews cover every neighborhood in the HEB area.",
      "Local move or long-distance relocation, we show up on time, protect your belongings, and quote transparent pricing with no hidden fees.",
    ],
    nearbyAreas: ["Euless", "Bedford", "North Richland Hills", "Colleyville", "Grapevine", "Arlington"],
    services: ["Local Hurst moves", "Apartment and condo moves", "Office and commercial relocation", "Long-distance moves", "Full packing and unpacking", "Labor-only moving"],
    zipCodes: ["76053", "76054"],
    faqs: [
      { q: "How much do movers cost in Hurst?", a: "Most local Hurst moves cost $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  desoto: {
    name: "DeSoto", state: "TX",
    metaTitle: "DeSoto TX Movers | Moving Company DeSoto TX | One World Van Lines",
    metaDesc: "Trusted movers in DeSoto, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout DeSoto and southern Dallas County. (660) 667-7770.",
    headline: "DeSoto TX Moving Company — South Dallas County Movers",
    intro: "One World Van Lines serves DeSoto with professional, reliable moving services. South of Dallas, DeSoto is a growing community with diverse housing and strong family values.",
    body: [
      "DeSoto is a vibrant city in southern Dallas County with a mix of established neighborhoods and new developments. Our crews handle local moves, long-distance relocations, and everything in between.",
      "ZIP codes served: 75115, 75123.",
    ],
    nearbyAreas: ["Duncanville", "Cedar Hill", "Dallas", "Lancaster", "Glenn Heights", "Midlothian"],
    services: ["Local DeSoto moves", "Family home moves", "Apartment and condo moves", "Long-distance moves", "Full packing and unpacking", "Office relocation"],
    zipCodes: ["75115", "75123"],
    faqs: [
      { q: "How much does it cost to move in DeSoto?", a: "Local DeSoto moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  "cedar-hill": {
    name: "Cedar Hill", state: "TX",
    metaTitle: "Cedar Hill TX Movers | Moving Company Cedar Hill TX | One World Van Lines",
    metaDesc: "Reliable movers in Cedar Hill, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Cedar Hill and southern Dallas County. (660) 667-7770.",
    headline: "Cedar Hill TX Moving Company — South Dallas County Movers",
    intro: "One World Van Lines serves Cedar Hill with professional moving services. Known for its rolling hills, state park, and scenic views, Cedar Hill is a growing community south of Dallas.",
    body: [
      "Cedar Hill offers a unique mix of suburban living and natural beauty. Our crews handle moves throughout the city, from the hills near Cedar Hill State Park to the growing neighborhoods near Joe Pool Lake.",
      "ZIP codes served: 75104.",
    ],
    nearbyAreas: ["DeSoto", "Duncanville", "Dallas", "Midlothian", "Lancaster", "Grand Prairie"],
    services: ["Local Cedar Hill moves", "Family home moves", "Apartment moves", "Long-distance moves", "Full packing and unpacking", "Specialty item moving"],
    zipCodes: ["75104"],
    faqs: [
      { q: "How much do movers cost in Cedar Hill?", a: "Most local Cedar Hill moves cost $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  duncanville: {
    name: "Duncanville", state: "TX",
    metaTitle: "Duncanville TX Movers | Moving Company Duncanville TX | One World Van Lines",
    metaDesc: "Trusted movers in Duncanville, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Duncanville and southern Dallas County. (660) 667-7770.",
    headline: "Duncanville TX Moving Company — South Dallas County Movers",
    intro: "One World Van Lines serves Duncanville with reliable, professional moving services. The 'City of Champions' is a well-established community with a strong sense of history and family.",
    body: [
      "Duncanville is one of the oldest communities in Dallas County, with a mix of historic homes and modern developments. Our crews handle moves throughout the city with the same care we bring to every job.",
      "ZIP codes served: 75116, 75137, 75138.",
    ],
    nearbyAreas: ["DeSoto", "Cedar Hill", "Dallas", "Lancaster", "Grand Prairie", "Arlington"],
    services: ["Local Duncanville moves", "Family home moves", "Apartment moves", "Long-distance moves", "Full packing and unpacking", "Office relocation"],
    zipCodes: ["75116", "75137", "75138"],
    faqs: [
      { q: "How much does it cost to move in Duncanville?", a: "Local Duncanville moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  manor: {
    name: "Manor", state: "TX",
    metaTitle: "Manor TX Movers | Moving Company Manor TX | One World Van Lines",
    metaDesc: "Reliable movers in Manor, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Manor and Travis County. (660) 667-7770.",
    headline: "Manor TX Moving Company — Fast-Growing Austin Suburb",
    intro: "One World Van Lines serves Manor, one of the fastest-growing cities in Texas. Just east of Austin, Manor attracts families and young professionals with affordable homes and new developments.",
    body: [
      "Manor has exploded in growth over the past decade, bringing thousands of new homes and businesses. Our crews handle new construction move-ins, local moves, and long-distance relocations to Manor.",
      "ZIP codes served: 78653.",
    ],
    nearbyAreas: ["Austin", "Pflugerville", "Elgin", "Taylor", "Round Rock"],
    services: ["Local Manor moves", "New construction move-ins", "Family home moves", "DFW-to-Manor long-distance", "Full packing and unpacking"],
    zipCodes: ["78653"],
    faqs: [
      { q: "How much do movers cost in Manor?", a: "Local Manor moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  bastrop: {
    name: "Bastrop", state: "TX",
    metaTitle: "Bastrop TX Movers | Moving Company Bastrop TX | One World Van Lines",
    metaDesc: "Trusted movers in Bastrop, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Bastrop County. (660) 667-7770.",
    headline: "Bastrop TX Moving Company — Historic City Movers",
    intro: "One World Van Lines serves Bastrop, the historic city along the Colorado River known for its charming downtown, state park, and growing community. We handle moves throughout Bastrop County with care.",
    body: [
      "Bastrop is one of the oldest towns in Texas, with a rich history and a growing modern population. Our crews handle moves from historic downtown homes to new suburban developments.",
      "ZIP codes served: 78602.",
    ],
    nearbyAreas: ["Austin", "San Marcos", "Elgin", "Lockhart", "Smithville"],
    services: ["Local Bastrop moves", "Historic home moves", "Family home moves", "DFW-to-Bastrop long-distance", "Full packing and unpacking"],
    zipCodes: ["78602"],
    faqs: [
      { q: "How much do movers cost in Bastrop?", a: "Local Bastrop moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  lakeway: {
    name: "Lakeway", state: "TX",
    metaTitle: "Lakeway TX Movers | Moving Company Lakeway TX | One World Van Lines",
    metaDesc: "White-glove movers in Lakeway, TX. One World Van Lines — licensed, bonded & insured. Luxury home moving on Lake Travis and throughout Lakeway. (660) 667-7770.",
    headline: "Lakeway TX Moving Company — Lake Travis Luxury Movers",
    intro: "One World Van Lines serves Lakeway with the white-glove moving service this upscale Lake Travis community demands. Waterfront homes, hillside properties, and gated communities — we handle it all.",
    body: [
      "Lakeway is one of the most desirable addresses in the Austin area, with stunning views of Lake Travis, golf courses, and luxury homes. Every move here requires careful planning and experienced crews.",
      "We coordinate HOA rules, gate access, and steep driveway access. Whether you're moving within Lakeway or arriving from DFW, our crew treats your home with the respect it deserves.",
    ],
    neighborhoods: [
      { name: "The Hills", note: "Gated golf community with luxury homes — we coordinate access and HOA requirements." },
      { name: "Lakeway Proper", note: "Waterfront and hillside properties requiring careful truck access and equipment planning." },
    ],
    nearbyAreas: ["Austin", "Bee Cave", "Dripping Springs", "Cedar Park", "Leander", "Spicewood"],
    services: ["Luxury home moves in Lakeway", "Lakefront property moving", "Hillside home moves", "Long-distance moves", "Full packing and unpacking", "White-glove furniture handling"],
    zipCodes: ["78734", "78738"],
    faqs: [
      { q: "How much do movers cost in Lakeway?", a: "Lakeway luxury home moves typically range from $700–$1,500+ for a 3–4 bedroom home, with white-glove service available. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  "bee-cave": {
    name: "Bee Cave", state: "TX",
    metaTitle: "Bee Cave TX Movers | Moving Company Bee Cave TX | One World Van Lines",
    metaDesc: "Professional movers in Bee Cave, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Bee Cave and Hill Country. (660) 667-7770.",
    headline: "Bee Cave TX Moving Company — Hill Country Movers",
    intro: "One World Van Lines serves Bee Cave, the growing Hill Country community just west of Austin. From shopping centers to residential neighborhoods, our crews handle every move with professionalism.",
    body: [
      "Bee Cave has grown rapidly from a small community to a thriving suburban destination with the Hill Country Galleria, new neighborhoods, and a mix of retail and residential. Our crews handle local and long-distance moves throughout.",
      "ZIP codes served: 78733, 78738.",
    ],
    nearbyAreas: ["Austin", "Lakeway", "Dripping Springs", "Cedar Park", "Leander"],
    services: ["Local Bee Cave moves", "Family home moves", "Apartment moves", "DFW-to-Bee Cave long-distance", "Full packing and unpacking"],
    zipCodes: ["78733", "78738"],
    faqs: [
      { q: "How much do movers cost in Bee Cave?", a: "Local Bee Cave moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  "dripping-springs": {
    name: "Dripping Springs", state: "TX",
    metaTitle: "Dripping Springs TX Movers | Moving Company Dripping Springs | One World Van Lines",
    metaDesc: "Trusted movers in Dripping Springs, TX — 'Gateway to the Hill Country.' One World Van Lines: licensed, bonded & insured. Local and long-distance moving. (660) 667-7770.",
    headline: "Dripping Springs TX Moving Company — Hill Country Gateway",
    intro: "One World Van Lines serves Dripping Springs, the 'Gateway to the Hill Country' and one of the fastest-growing communities in the Austin area. Known for wineries, rolling hills, and beautiful homes.",
    body: [
      "Dripping Springs has become a destination for families seeking Hill Country living with Austin proximity. Our crews handle moves from downtown Dripping Springs to the sprawling ranch properties and new subdivisions.",
      "ZIP codes served: 78620.",
    ],
    nearbyAreas: ["Austin", "Bee Cave", "Lakeway", "Driftwood", "Wimberley", "Buda"],
    services: ["Local Dripping Springs moves", "Ranch and estate property moves", "Family home moves", "DFW-to-Dripping Springs long-distance", "Full packing and unpacking"],
    zipCodes: ["78620"],
    faqs: [
      { q: "How much do movers cost in Dripping Springs?", a: "Local Dripping Springs moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  wimberley: {
    name: "Wimberley", state: "TX",
    metaTitle: "Wimberley TX Movers | Moving Company Wimberley TX | One World Van Lines",
    metaDesc: "Reliable movers in Wimberley, TX — Hill Country jewel. One World Van Lines: licensed, bonded & insured. Local and long-distance moving throughout Wimberley and Hays County. (660) 667-7770.",
    headline: "Wimberley TX Moving Company — Hill Country Jewel Movers",
    intro: "One World Van Lines serves Wimberley, the charming Hill Country town known for its art galleries, natural springs, and scenic beauty. We handle moves throughout this unique community with care.",
    body: [
      "Wimberley is one of the most beautiful communities in the Texas Hill Country. Our crews handle moves from the village center to the sprawling ranch properties and everything in between.",
      "ZIP codes served: 78676.",
    ],
    nearbyAreas: ["Dripping Springs", "San Marcos", "Austin", "Buda", "Kyle", "Blanco"],
    services: ["Local Wimberley moves", "Ranch and property moves", "Family home moves", "DFW-to-Wimberley long-distance", "Full packing and unpacking"],
    zipCodes: ["78676"],
    faqs: [
      { q: "How much do movers cost in Wimberley?", a: "Local Wimberley moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  houston: {
    name: "Houston", state: "TX",
    metaTitle: "Houston TX Movers | Moving Company Houston TX | One World Van Lines",
    metaDesc: "One World Van Lines — trusted Houston movers. Licensed, bonded & insured. Local, long-distance, apartment, and office moving across the Houston Metroplex. Call (660) 667-7770 for a free estimate.",
    headline: "Houston's Trusted Moving Company — One World Van Lines",
    intro: "One World Van Lines serves the entire Houston Metroplex, from downtown high-rises to suburban homes in The Woodlands, Katy, Sugar Land, and beyond. Licensed, insured, and family-owned since 2013.",
    body: [
      "Houston is the fourth-largest city in America and the heart of the Texas energy corridor. Whether you are moving into a downtown high-rise, a Medical Center condo, or a suburban home in the Energy Corridor, our crews know the Houston metro inside and out.",
      "We handle Houston moves of every size — from studio apartments to multi-bedroom family homes, from local moves within the Houston Metroplex to long-distance relocations from Dallas, Austin, or out of state.",
      "ZIP codes served: 77002, 77004, 77005, 77006, 77007, 77008, 77019, 77024, 77027, 77030, 77042, 77046, 77054, 77056, 77057, 77063, 77077, 77079, 77080, 77081, 77082, 77084, 77090, 77094, 77095, 77096, 77098, 77099, 77201, 77339, 77345, 77346, 77377, 77379, 77380, 77381, 77382, 77386, 77388, 77389, 77396, 77401, 77429, 77433, 77449, 77450, 77459, 77469, 77477, 77478, 77479, 77489, 77493, 77494, 77498, 77502, 77503, 77504, 77505, 77506, 77520, 77530, 77532, 77536, 77546, 77547, 77571, 77573, 77581, 77584, 77586, 77587, 77598, 77601.",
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
      { q: "How much do movers cost in Houston?", a: "Local Houston moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Houston are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
      { q: "Do you move apartments and high-rises in Houston?", a: "Yes. We handle Houston apartment and high-rise moves with freight elevator coordination, COI provision, and floor protection. We know the buildings in Downtown, Uptown, the Galleria, and the Medical Center." },
    ],
  },
  "the-woodlands": {
    name: "The Woodlands", state: "TX",
    metaTitle: "The Woodlands TX Movers | Moving Company The Woodlands | One World Van Lines",
    metaDesc: "Trusted movers in The Woodlands, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout The Woodlands and Montgomery County. (660) 667-7770.",
    headline: "The Woodlands TX Moving Company — Master-Planned Community Movers",
    intro: "One World Van Lines serves The Woodlands, one of Texas's most celebrated master-planned communities. From the villages to Town Center, our crews handle every move with the care this community deserves.",
    body: [
      "The Woodlands is a collection of villages, each with its own character and amenities. Whether you are moving to Town Center, East Shore, Hughes Landing, or the established family villages, our crews know the HOA rules, access points, and canopy roads.",
      "We serve all ZIP codes in The Woodlands: 77354, 77375, 77380, 77381, 77382, 77383, 77384, 77385, 77386, 77389, 77393.",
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
      { q: "How much do movers cost in The Woodlands?", a: "Local The Woodlands moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from The Woodlands are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  katy: {
    name: "Katy", state: "TX",
    metaTitle: "Katy TX Movers | Moving Company Katy TX | One World Van Lines",
    metaDesc: "Trusted movers in Katy, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Katy, Cinco Ranch, and the Energy Corridor. (660) 667-7770.",
    headline: "Katy TX Moving Company — Cinco Ranch & Beyond",
    intro: "One World Van Lines serves Katy, one of Houston's fastest-growing suburbs. From Cinco Ranch to Seven Meadows, our crews handle every move with the care and efficiency Katy families expect.",
    body: [
      "Katy blends small-town Texas charm with explosive growth, master-planned communities, and some of the best schools in the state. Whether you are moving within Katy or arriving from DFW or Austin, our crews know the area and the communities.",
      "We serve all ZIP codes in Katy: 77449, 77450, 77491, 77492, 77493, 77494.",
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
      { q: "How much do movers cost in Katy?", a: "Local Katy moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Katy are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  "sugar-land": {
    name: "Sugar Land", state: "TX",
    metaTitle: "Sugar Land TX Movers | Moving Company Sugar Land TX | One World Van Lines",
    metaDesc: "Trusted movers in Sugar Land, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Sugar Land, First Colony, and Fort Bend County. (660) 667-7770.",
    headline: "Sugar Land TX Moving Company — First Colony & Riverstone Movers",
    intro: "One World Van Lines serves Sugar Land, one of Houston's most desirable and diverse suburbs. From First Colony to Riverstone, our crews handle every move with professionalism and care.",
    body: [
      "Sugar Land blends a walkable town center, thriving job market, top schools, and a diversity that makes the food scene alone worth the move. Whether you are moving within Sugar Land or arriving from DFW or Austin, our crews know the area.",
      "We serve all ZIP codes in Sugar Land: 77478, 77479, 77487, 77496, 77498.",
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
      { q: "How much do movers cost in Sugar Land?", a: "Local Sugar Land moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Sugar Land are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  cypress: {
    name: "Cypress", state: "TX",
    metaTitle: "Cypress TX Movers | Moving Company Cypress TX | One World Van Lines",
    metaDesc: "Trusted movers in Cypress, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Cypress, Bridgeland, and Towne Lake. (660) 667-7770.",
    headline: "Cypress TX Moving Company — Bridgeland & Towne Lake Movers",
    intro: "One World Van Lines serves Cypress, one of Houston's greenest and most spacious suburbs. From Bridgeland to Towne Lake, our crews handle every move with the care this nature-focused community deserves.",
    body: [
      "Cypress is anchored by Cypress Creek and sprawling master-planned communities that have made it one of Houston's fastest-growing suburbs. The area feels greener and more spacious than much of the Houston metro, and the schools are a major draw.",
      "We serve all ZIP codes in Cypress: 77429, 77433, 77410.",
    ],
    neighborhoods: [
      { name: "Bridgeland", note: "11,000-acre master-planned community with lakes, trails, and parks — outdoor living focus." },
      { name: "Towne Lake", note: "Built around a 300-acre lake — waterfront homes and kayak-friendly living." },
      { name: "Blackhorse Ranch / Coles Crossing", note: "Established communities with golf courses and mature trees." },
      { name: "Cypress Creek Lakes / Cypress Springs", note: "Newer construction with family-friendly amenities and Cy-Fair ISD." },
    ],
    nearbyAreas: ["Houston", "The Woodlands", "Katy", "Spring", "Tomball", "Hockley", "Waller", "Magnolia", "Hempstead"],
    services: ["Local Cypress moves", "Bridgeland and Towne Lake community moves", "Family home moves", "Long-distance moves to/from Cypress", "Full packing and unpacking", "New construction move-ins"],
    zipCodes: ["77429", "77433", "77410"],
    faqs: [
      { q: "How much do movers cost in Cypress?", a: "Local Cypress moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Cypress are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  pearland: {
    name: "Pearland", state: "TX",
    metaTitle: "Pearland TX Movers | Moving Company Pearland TX | One World Van Lines",
    metaDesc: "Trusted movers in Pearland, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Pearland, Shadow Creek Ranch, and Brazoria County. (660) 667-7770.",
    headline: "Pearland TX Moving Company — Shadow Creek Ranch & Beyond",
    intro: "One World Van Lines serves Pearland, one of Houston's fastest-growing suburbs. From Shadow Creek Ranch to the Medical Center corridor, our crews handle every move with the care Pearland families expect.",
    body: [
      "Pearland offers something rare: proximity to Houston's major employment centers without the inner-loop price tag. The Texas Medical Center is fifteen minutes north, and the city is a magnet for medical professionals and growing families.",
      "We serve all ZIP codes in Pearland: 77581, 77583, 77584, 77588.",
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
      { q: "How much do movers cost in Pearland?", a: "Local Pearland moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Pearland are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  spring: {
    name: "Spring", state: "TX",
    metaTitle: "Spring TX Movers | Moving Company Spring TX | One World Van Lines",
    metaDesc: "Trusted movers in Spring, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Spring, Old Town Spring, and Klein ISD. (660) 667-7770.",
    headline: "Spring TX Moving Company — Old Town Spring & Master-Planned Movers",
    intro: "One World Van Lines serves Spring, the Houston suburb with a split personality: historic charm in Old Town Spring and modern convenience in the master-planned communities. We handle both with care.",
    body: [
      "Spring is twenty-five miles north of downtown Houston, offering character and convenience. The ExxonMobil campus is nearby, The Woodlands is just up the road, and the Grand Parkway keeps expanding access.",
      "We serve all ZIP codes in Spring: 77373, 77379, 77380, 77383, 77386, 77388, 77389, 77391, 77393.",
    ],
    neighborhoods: [
      { name: "Old Town Spring", note: "Historic district with narrow streets and character homes — plan truck access ahead." },
      { name: "Gleannloch Farms / The Legends", note: "Master-planned communities with golf and pools — family-friendly and mover-friendly." },
      { name: "Windrose / Augusta Pines", note: "Upscale communities with private lakes and walking trails." },
      { name: "Auburn Lakes / Trails at Auburn Lakes", note: "Newer construction with modern floor plans and family amenities." },
    ],
    nearbyAreas: ["Houston", "The Woodlands", "Conroe", "Tomball", "Humble", "Kingwood", "Klein", "Cypress", "Katy"],
    services: ["Local Spring moves", "Old Town Spring historic home moves", "Master-planned community moves", "Long-distance moves to/from Spring", "Full packing and unpacking", "Corporate relocation"],
    zipCodes: ["77373", "77379", "77380", "77383", "77386", "77388", "77389", "77391", "77393"],
    faqs: [
      { q: "How much do movers cost in Spring?", a: "Local Spring moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Spring are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  conroe: {
    name: "Conroe", state: "TX",
    metaTitle: "Conroe TX Movers | Moving Company Conroe TX | One World Van Lines",
    metaDesc: "Trusted movers in Conroe, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Conroe, Lake Conroe, and Montgomery County. (660) 667-7770.",
    headline: "Conroe TX Moving Company — Lake Conroe & Montgomery County Movers",
    intro: "One World Van Lines serves Conroe, the growing city north of Houston on the shores of Lake Conroe. From downtown to the lakefront, our crews handle every move with care and professionalism.",
    body: [
      "Conroe has grown rapidly from a small town to a thriving city with a strong economy and beautiful lakefront properties. Whether you are moving within Conroe, arriving from DFW or Austin, or relocating to the lake, our crews know the area.",
      "We serve all ZIP codes in Conroe: 77301, 77302, 77303, 77304, 77305, 77306, 77318, 77384, 77385, 77356, 77316, 77378, 77382, 77386, 77389, 77393.",
    ],
    nearbyAreas: ["Houston", "The Woodlands", "Spring", "Tomball", "Magnolia", "Montgomery", "Willis", "Huntsville", "Cypress", "Katy"],
    services: ["Local Conroe moves", "Lake Conroe waterfront property moves", "Family home moves", "Long-distance moves to/from Conroe", "Full packing and unpacking", "Ranch and estate property moves"],
    zipCodes: ["77301", "77302", "77303", "77304", "77305", "77306", "77318", "77384", "77385", "77356", "77316", "77378", "77382", "77386", "77389", "77393"],
    faqs: [
      { q: "How much do movers cost in Conroe?", a: "Local Conroe moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Conroe are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  tomball: {
    name: "Tomball", state: "TX",
    metaTitle: "Tomball TX Movers | Moving Company Tomball TX | One World Van Lines",
    metaDesc: "Trusted movers in Tomball, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout Tomball and the northwest Houston corridor. (660) 667-7770.",
    headline: "Tomball TX Moving Company — Northwest Houston Corridor Movers",
    intro: "One World Van Lines serves Tomball, the charming northwest Houston suburb with a historic downtown and rapidly growing communities. Our crews handle every move with the care Tomball residents expect.",
    body: [
      "Tomball has grown from a small railroad town to a thriving suburban community with excellent schools, a historic downtown, and new developments. Whether you are moving within Tomball or arriving from DFW or Austin, our crews know the area.",
      "We serve all ZIP codes in Tomball: 77375, 77377, 77362, 77388, 77389, 77380, 77381, 77382, 77386, 77393, 77375, 77377.",
    ],
    nearbyAreas: ["Houston", "The Woodlands", "Cypress", "Spring", "Conroe", "Magnolia", "Waller", "Hempstead", "Pinehurst", "Hockley"],
    services: ["Local Tomball moves", "Historic downtown home moves", "Family home moves", "Long-distance moves to/from Tomball", "Full packing and unpacking", "New construction move-ins"],
    zipCodes: ["77375", "77377", "77362", "77388", "77389", "77380", "77381", "77382", "77386", "77393"],
    faqs: [
      { q: "How much do movers cost in Tomball?", a: "Local Tomball moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from Tomball are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
    ],
  },
  "league-city": {
    name: "League City", state: "TX",
    metaTitle: "League City TX Movers | Moving Company League City TX | One World Van Lines",
    metaDesc: "Trusted movers in League City, TX. One World Van Lines — licensed, bonded & insured. Local and long-distance moving throughout League City, Clear Lake, and Galveston County. (660) 667-7770.",
    headline: "League City TX Moving Company — Clear Lake & Galveston County Movers",
    intro: "One World Van Lines serves League City, the growing coastal suburb south of Houston. From Clear Lake to the waterfront, our crews handle every move with the care this bayou community deserves.",
    body: [
      "League City is one of the fastest-growing cities in the Houston Metroplex, offering a coastal lifestyle with quick access to Houston, Galveston, and the NASA corridor. Whether you are moving within League City or arriving from DFW or Austin, our crews know the area.",
      "We serve all ZIP codes in League City: 77573, 77565, 77574, 77539, 77546, 77586, 77598, 77511, 77518, 77590, 77591, 77568, 77563, 77554, 77551, 77550, 77552, 77553, 77555, 77566.",
    ],
    nearbyAreas: ["Houston", "Pearland", "Friendswood", "Clear Lake", "Webster", "Dickinson", "Kemah", "Seabrook", "Galveston", "Santa Fe", "La Marque", "Texas City", "Alvin", "Manvel"],
    services: ["Local League City moves", "Clear Lake waterfront property moves", "Family home moves", "Long-distance moves to/from League City", "Full packing and unpacking", "NASA corridor relocation"],
    zipCodes: ["77573", "77565", "77574", "77539", "77546", "77586", "77598", "77511", "77518", "77590", "77591", "77568", "77563", "77554", "77551", "77550", "77552", "77553", "77555", "77566"],
    faqs: [
      { q: "How much do movers cost in League City?", a: "Local League City moves typically range from $350–$700 for a 1–2 bedroom and $700–$1,400 for a 3–4 bedroom home. Long-distance moves to/from League City are priced by volume and distance. We provide free, itemized estimates with no hidden fees." },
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
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const createLead = useCreateLead();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", phone: "", email: "", moveDate: "", bedroomCount: 2, moveType: "residential" },
  });

  const onSubmit = (values: z.infer<typeof schema>) => {
    createLead.mutate({ data: { ...values, moveFromAddress: (city?.name ?? "") + ", TX", source: "website_form" } }, {
      onSuccess: () => { setSubmitted(true); toast({ title: "Request received!", description: "We'll call you within 1 hour." }); },
      onError: () => toast({ title: "Error", description: "Please call us at (660) 667-7770.", variant: "destructive" }),
    });
  };

  if (!city) return <NotFound />;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MovingCompany",
    "name": "One World Van Lines",
    "url": `https://oneworldvanlines.net/locations/${citySlug}`,
    "telephone": "+1-660-667-7770",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "2305 Belt Line Rd, Suite 120B",
      "addressLocality": "Carrollton",
      "addressRegion": "TX",
      "postalCode": "75006",
      "addressCountry": "US"
    },
    "areaServed": `${city.name}, TX`,
    "description": city.intro,
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.9",
      "bestRating": "5",
      "ratingCount": "5430"
    }
  };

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
        schema={[structuredData, breadcrumbSchema, ...(city.faqs && city.faqs.length > 0 ? [{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          "mainEntity": city.faqs.map(f => ({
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
              <span className="text-sm text-primary-foreground/70">4.9/5 · 15+ years of moves</span>
            </div>
          </motion.div>

          {/* Quote Form */}
          <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="bg-background text-foreground rounded-xl p-6 shadow-2xl">
            {submitted ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-3" />
                <h3 className="text-xl font-serif font-bold mb-2">Request Received</h3>
                <p className="text-muted-foreground text-sm">A coordinator will call you within 1 hour (7am–8pm CST).</p>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-serif font-bold mb-1">Free {city.name} Moving Quote</h3>
                <p className="text-sm text-muted-foreground mb-4">We respond within 1 hour · No obligation</p>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                    <Button type="submit" className="w-full" disabled={createLead.isPending}>
                      {createLead.isPending ? "Submitting..." : `Get My ${city.name} Moving Quote`}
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
            {city.faqs && city.faqs.length > 0 && (
              <div className="mt-12">
                <h3 className="text-2xl font-serif font-bold mb-6">{city.name} Moving FAQ</h3>
                <div className="space-y-4">
                  {city.faqs.map((faq, i) => (
                    <div key={i} className="border border-border rounded-xl p-5">
                      <h4 className="font-semibold mb-2">{faq.q}</h4>
                      <p className="text-muted-foreground text-sm leading-relaxed">{faq.a}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div>
            <div className="bg-secondary/30 rounded-xl p-6 mb-6">
              <h4 className="font-serif font-bold text-lg mb-4">Contact Us</h4>
              <a href="tel:6606677770" className="flex items-center gap-2 text-foreground font-medium mb-3 hover:text-primary">
                <Phone className="w-5 h-5 text-primary" /> (660) 667-7770
              </a>
              <a href="https://wa.me/16606677770" className="flex items-center gap-2 text-foreground font-medium mb-3 hover:text-primary">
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
                  { icon: Award, text: "4.9★ · 15+ years of experience" },
                  { icon: Truck, text: "Direct carrier — not a broker" },
                  { icon: Phone, text: "1-hour response, 7am–8pm daily" },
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
              <div className="flex justify-center gap-0.5 mb-2">
                {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-secondary text-secondary" />)}
              </div>
              <p className="font-semibold text-sm mb-1">4.9 / 5.0 Rating</p>
              <p className="text-xs text-primary-foreground/70">Based on years of experience across DFW and Austin</p>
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
            <a href="tel:6606677770" className="inline-flex items-center justify-center gap-2 px-7 py-3 bg-primary text-primary-foreground rounded font-semibold hover:bg-primary/90 transition-colors">
              <Phone className="w-4 h-4" /> (660) 667-7770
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
