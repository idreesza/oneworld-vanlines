// In-state moving routes rendered at /routes/:slug (SEO audit 2026-12-10).
//
// Targets searches like "dallas to austin movers" / "dallas to houston moving
// cost", which previously only had blog guides.
//
// PRICING (owner decision 2026-12-10): moves of 50–300 mi are billed hourly,
// warehouse to warehouse, including the crew's round-trip drive — the same
// rule the calculator applies via midRangeDrive() in src/lib/quote-engine.ts.
// No dollar figures here; the calculator renders those.

export type MovingRoute = {
  from: string;
  to: string;
  fromSlug?: string; // /locations/:slug if we have one
  toSlug?: string;
  miles: number;
  highway: string;
  driveTime: string;
  metaTitle: string;
  metaDesc: string;
  headline: string;
  intro: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
  tips: string[];
  destinationAreas: Array<{ name: string; slug?: string }>;
  faqs: Array<{ q: string; a: string }>;
  guides: Array<{ slug: string; title: string }>;
};

export const movingRoutes: Record<string, MovingRoute> = {
  "dallas-to-austin": {
    from: "Dallas", to: "Austin", fromSlug: "dallas", toSlug: "austin",
    miles: 195, highway: "I-35", driveTime: "3–4 hours",
    metaTitle: "Dallas to Austin Movers | One World Van Lines",
    metaDesc: "Moving from Dallas to Austin? Dedicated truck, same crew from load to delivery, written estimate. Licensed & insured Texas movers. Call (254) 435-5877.",
    headline: "Dallas to Austin Movers — One Truck, One Crew, Door to Door",
    intro: "Dallas to Austin is one of the most common long moves in Texas. It's about 195 miles down I-35, and your belongings ride on a dedicated truck with the same crew that loaded them — no transfers to another truck and no stops for other customers along the way.",
    sections: [
      {
        heading: "How a Dallas to Austin Move Works",
        paragraphs: [
          "We load in Dallas–Fort Worth, drive straight down I-35, and unload in Austin. Smaller moves can often be loaded and delivered the same day or the next morning. For larger homes, we'll set a delivery date with you when you book, in writing.",
          "I-35 is the wild card. Construction through Waco and Temple and traffic on the approach into Austin can add an hour or more, so we plan departure times around the worst of it, and you can follow the truck with GPS tracking.",
        ],
      },
      {
        heading: "What It Costs to Move From Dallas to Austin",
        paragraphs: [
          "A Dallas to Austin move is billed by the hour, warehouse to warehouse, at the same crew rates as a local move. That means your total covers loading, unloading, and the crew's round-trip drive — about 8 hours for the roughly 390-mile round trip. Packing, stairs or elevators, and specialty items like pianos or safes add to it. Pick the 100–200 or 200–300 mile option in our calculator (or enter both addresses on the homepage) for a price range that includes the drive, and we confirm it in a written estimate before you book.",
          "The cheapest dates are mid-week and mid-month, and September through April is noticeably easier to book than summer, when leases turn over and university moves fill up Austin's calendar.",
        ],
      },
      {
        heading: "Landing in Austin",
        paragraphs: [
          "We serve the whole Austin metro, so the crew that delivers is familiar with the area: downtown and East Austin high-rises with strict elevator windows, and the fast-growing suburbs to the north — Round Rock, Cedar Park, Leander, Georgetown and Pflugerville — where new-build HOA rules are common. Send us the move-in rules for your new building or neighborhood and we'll plan delivery around them.",
        ],
      },
    ],
    tips: [
      "Reserve the freight elevator at both buildings for the same day as your move window.",
      "Avoid Friday afternoon departures — I-35 southbound is at its worst.",
      "Keep keys, chargers, medications and documents with you, not on the truck.",
      "Book 3–4 weeks ahead for summer and end-of-month dates.",
    ],
    destinationAreas: [
      { name: "Austin", slug: "austin" }, { name: "Round Rock", slug: "round-rock" }, { name: "Cedar Park", slug: "cedar-park" },
      { name: "Leander", slug: "leander" }, { name: "Georgetown", slug: "georgetown" }, { name: "Pflugerville", slug: "pflugerville" },
      { name: "Kyle", slug: "kyle" }, { name: "Buda", slug: "buda" },
    ],
    faqs: [
      { q: "How long does a Dallas to Austin move take?", a: "The drive is 3–4 hours. Smaller homes are often loaded and delivered the same day or next morning; for larger homes we agree a delivery date in writing when you book." },
      { q: "Will my things be on a truck with someone else's?", a: "No. Your move goes on a dedicated truck with no other customers' shipments, and the same crew loads and delivers." },
      { q: "Can you move me from Austin back to Dallas?", a: "Yes. We run the I-35 corridor in both directions and serve both metros." },
      { q: "Are you licensed and insured?", a: "Yes. One World Van Lines is licensed, bonded and insured, registered with the FMCSA under USDOT 2388619 and MC 820945." },
    ],
    guides: [
      { slug: "moving-from-dallas-to-austin-2026-guide", title: "Moving from Dallas to Austin in 2026: Costs, Timing & What to Expect" },
      { slug: "moving-to-austin-tx-2026-relocation-guide", title: "Moving to Austin, TX: 2026 Relocation Guide" },
      { slug: "moving-to-round-rock-tx-2026-relocation-guide", title: "Moving to Round Rock, TX: 2026 Relocation Guide" },
    ],
  },

  "dallas-to-houston": {
    from: "Dallas", to: "Houston", fromSlug: "dallas", toSlug: "houston",
    miles: 240, highway: "I-45", driveTime: "3.5–4 hours",
    metaTitle: "Dallas to Houston Movers | One World Van Lines",
    metaDesc: "Moving from Dallas to Houston? Dedicated truck down I-45, same crew start to finish, written estimate. Licensed & insured. Call (254) 435-5877.",
    headline: "Dallas to Houston Movers — Straight Down I-45 on a Dedicated Truck",
    intro: "Dallas to Houston is about 240 miles down I-45 through Corsicana and Huntsville. We load in DFW, drive your belongings straight to Houston on a dedicated truck, and the same crew unloads at your new home.",
    sections: [
      {
        heading: "How a Dallas to Houston Move Works",
        paragraphs: [
          "A typical Dallas to Houston move loads in the morning, drives I-45 in the afternoon, and delivers that evening or the next morning, depending on the size of the home and your building's move-in hours. Larger homes get a delivery date agreed in writing when you book.",
          "Traffic thickens sharply from The Woodlands south into Houston, so we time departures to avoid arriving at rush hour. If your new home is in Katy, Sugar Land or Pearland, the route around the city matters as much as I-45 itself — we plan it in advance.",
        ],
      },
      {
        heading: "What It Costs to Move From Dallas to Houston",
        paragraphs: [
          "A Dallas to Houston move is billed by the hour, warehouse to warehouse, at our standard crew rates. Your total covers loading, unloading, and the crew's round-trip drive — about 10 hours for the roughly 480-mile round trip. Packing, stairs, elevator buildings and specialty items add to that. Choose the 200–300 mile option in our calculator (or enter both addresses on the homepage) for a price range that includes the drive, and we confirm it in a written estimate before you book.",
          "Houston's heat and humidity are hard on furniture and electronics sitting in a truck, which is one more reason a direct, dedicated truck beats a consolidated load that waits in a warehouse.",
        ],
      },
      {
        heading: "Landing in Houston",
        paragraphs: [
          "We serve Houston and its suburbs — The Woodlands, Katy, Sugar Land and Pearland — including high-rises in Downtown, Midtown and the Galleria area, where loading docks and elevator reservations are strict. Send us your building's rules and certificate of insurance requirements and we'll take care of them.",
        ],
      },
    ],
    tips: [
      "Ask your Houston building for its COI requirements early — high-rises often need several days' notice.",
      "Plan to arrive outside Houston rush hour; we time departures from Dallas around it.",
      "Hurricane season runs June–November — leave flexibility in your dates if you can.",
      "Book 3–4 weeks ahead for summer and end-of-month moves.",
    ],
    destinationAreas: [
      { name: "Houston", slug: "houston" }, { name: "The Woodlands", slug: "the-woodlands" }, { name: "Katy", slug: "katy" },
      { name: "Sugar Land", slug: "sugar-land" }, { name: "Pearland", slug: "pearland" },
    ],
    faqs: [
      { q: "How long does it take to move from Dallas to Houston?", a: "The drive is 3.5–4 hours down I-45. Many moves load in the morning and deliver that evening or the next morning; larger homes get a delivery date in writing." },
      { q: "Do you share the truck with other customers?", a: "No. Your belongings travel on a dedicated truck, loaded and delivered by the same crew." },
      { q: "Can you move me from Houston to Dallas?", a: "Yes. We serve both metros and run I-45 in both directions." },
      { q: "Do you handle Houston high-rise move-ins?", a: "Yes. We coordinate elevator reservations and loading dock times, and provide the certificate of insurance your building requires." },
    ],
    guides: [
      { slug: "moving-from-dallas-to-houston-tx", title: "Moving from Dallas to Houston, TX — What to Know Before You Relocate" },
      { slug: "moving-to-houston-tx-2026-relocation-guide", title: "Moving to Houston, TX: 2026 Relocation Guide" },
      { slug: "houston-apartment-moving-guide-2026", title: "Houston Apartment Moving Guide 2026" },
    ],
  },

  "dallas-to-san-antonio": {
    from: "Dallas", to: "San Antonio", fromSlug: "dallas",
    miles: 275, highway: "I-35", driveTime: "4–4.5 hours",
    metaTitle: "Dallas to San Antonio Movers | One World Van Lines",
    metaDesc: "Moving from Dallas to San Antonio? Dedicated truck down I-35, same crew door to door, written estimate. Licensed & insured Texas movers. Call (254) 435-5877.",
    headline: "Dallas to San Antonio Movers — Dedicated Truck Down I-35",
    intro: "Dallas to San Antonio is about 275 miles down I-35 through Waco, Austin and New Braunfels. We load in DFW and drive your belongings straight there on a dedicated truck, with the same crew from your old front door to your new one.",
    sections: [
      {
        heading: "How a Dallas to San Antonio Move Works",
        paragraphs: [
          "This is the longest of the I-35 runs, and the route goes through Austin, one of the most congested stretches of I-35. We plan departure times to clear Austin outside rush hour, which can save an hour or more on the road.",
          "Smaller moves can often load and deliver within about a day. For larger homes, we agree the delivery date in writing when you book, so you can line up closing, utilities and time off work around it.",
        ],
      },
      {
        heading: "What It Costs to Move From Dallas to San Antonio",
        paragraphs: [
          "A Dallas to San Antonio move is billed by the hour, warehouse to warehouse, at our standard crew rates. Your total covers loading, unloading, and the crew's round-trip drive — about 11 hours for the roughly 550-mile round trip. Packing, stairs or elevators, and specialty items add to that. Choose the 200–300 mile option in our calculator for a price range that includes the drive, and we confirm it in a written estimate before you book.",
          "Many San Antonio moves are tied to military and medical jobs with fixed report dates. Tell us your deadline up front and we'll schedule backward from it.",
        ],
      },
      {
        heading: "Landing in San Antonio and New Braunfels",
        paragraphs: [
          "We deliver across San Antonio and the I-35 corridor north of it, including New Braunfels and the Hill Country communities between Austin and San Antonio. New subdivisions there often have HOA move-in rules; send them over and we'll plan around them.",
        ],
      },
    ],
    tips: [
      "Leave DFW early to clear Austin before afternoon traffic.",
      "If your move is tied to a report date, tell us at booking so we schedule backward from it.",
      "Keep important documents, keys and medications with you.",
      "Book 3–4 weeks ahead for summer moves.",
    ],
    destinationAreas: [
      { name: "San Antonio" }, { name: "New Braunfels", slug: "new-braunfels" }, { name: "San Marcos", slug: "san-marcos" },
      { name: "Wimberley", slug: "wimberley" },
    ],
    faqs: [
      { q: "How long is the drive from Dallas to San Antonio?", a: "About 275 miles and 4–4.5 hours on I-35, depending heavily on traffic through Austin." },
      { q: "Will my belongings be transferred to another truck?", a: "No. Your move stays on one dedicated truck with the same crew from loading to delivery." },
      { q: "Can you meet a fixed report or closing date?", a: "Tell us the date when you book and we'll schedule around it, with the delivery date confirmed in writing." },
      { q: "Are you licensed and insured?", a: "Yes. One World Van Lines is licensed, bonded and insured, registered with the FMCSA under USDOT 2388619 and MC 820945." },
    ],
    guides: [
      { slug: "long-distance-moving-from-texas-what-to-expect-2026", title: "Long-Distance Moving from Texas in 2026: What to Expect" },
      { slug: "best-time-of-year-to-move-in-texas-2026", title: "The Best Time of Year to Move in Texas (2026)" },
      { slug: "ultimate-moving-checklist-8-week-timeline-2026", title: "The Ultimate Moving Checklist: An 8-Week Timeline (2026)" },
    ],
  },

  "fort-worth-to-houston": {
    from: "Fort Worth", to: "Houston", fromSlug: "fort-worth", toSlug: "houston",
    miles: 265, highway: "I-45", driveTime: "4–4.5 hours",
    metaTitle: "Fort Worth to Houston Movers | One World Van Lines",
    metaDesc: "Moving from Fort Worth to Houston? Dedicated truck, same crew start to finish, written estimate. Licensed & insured Texas movers. Call (254) 435-5877.",
    headline: "Fort Worth to Houston Movers — Tarrant County to the Gulf Coast",
    intro: "Fort Worth to Houston is about 265 miles. We load anywhere in Tarrant County — Fort Worth, Arlington, Keller, Mansfield and the Mid-Cities — and drive your belongings to Houston on a dedicated truck, delivered by the same crew.",
    sections: [
      {
        heading: "How a Fort Worth to Houston Move Works",
        paragraphs: [
          "From the west side of the Metroplex, the fastest route usually joins I-45 south of Dallas rather than crossing downtown. We pick the route on the day based on traffic, and time departures so the truck reaches Houston outside rush hour.",
          "Smaller homes are often loaded and delivered within about a day. For bigger homes, we agree the delivery date in writing at booking.",
        ],
      },
      {
        heading: "What It Costs to Move From Fort Worth to Houston",
        paragraphs: [
          "A Fort Worth to Houston move is billed by the hour, warehouse to warehouse, at our standard crew rates. Your total covers loading, unloading, and the crew's round-trip drive — about 11 hours for the roughly 530-mile round trip. Packing, stairs or elevators, and specialty items add to that. Choose the 200–300 mile option in our calculator for a price range that includes the drive, and we confirm it in a written estimate before you book.",
          "Many Fort Worth homes have large garages and workshops. Tools, yard equipment and gym gear add up quickly, so include them in your inventory to keep the estimate accurate.",
        ],
      },
      {
        heading: "Landing in Houston",
        paragraphs: [
          "We deliver across Houston, Katy, Sugar Land, Pearland and The Woodlands. For high-rise and apartment move-ins, send us the building's elevator and certificate of insurance requirements and we'll handle them.",
        ],
      },
    ],
    tips: [
      "Include garage, workshop and yard items in your inventory — they're often forgotten.",
      "Ask Houston buildings for COI requirements early.",
      "Hurricane season runs June–November; leave flexibility in your dates if you can.",
      "Book 3–4 weeks ahead for summer moves.",
    ],
    destinationAreas: [
      { name: "Houston", slug: "houston" }, { name: "Katy", slug: "katy" }, { name: "Sugar Land", slug: "sugar-land" },
      { name: "Pearland", slug: "pearland" }, { name: "The Woodlands", slug: "the-woodlands" },
    ],
    faqs: [
      { q: "How long does a Fort Worth to Houston move take?", a: "The drive is about 4–4.5 hours. Smaller homes often load and deliver within about a day; larger homes get a delivery date in writing." },
      { q: "Do you pick up anywhere in Tarrant County?", a: "Yes — Fort Worth, Arlington, Keller, Mansfield, the Mid-Cities and surrounding areas." },
      { q: "Will my things share a truck with another move?", a: "No. Your belongings go on a dedicated truck with the same crew from start to finish." },
      { q: "Are you licensed and insured?", a: "Yes. One World Van Lines is licensed, bonded and insured, registered with the FMCSA under USDOT 2388619 and MC 820945." },
    ],
    guides: [
      { slug: "moving-to-houston-tx-2026-relocation-guide", title: "Moving to Houston, TX: 2026 Relocation Guide" },
      { slug: "moving-to-katy-tx-2026-relocation-guide", title: "Moving to Katy, TX: 2026 Relocation Guide" },
      { slug: "long-distance-moving-from-texas-what-to-expect-2026", title: "Long-Distance Moving from Texas in 2026: What to Expect" },
    ],
  },
};

export const routeSlugs = Object.keys(movingRoutes);
