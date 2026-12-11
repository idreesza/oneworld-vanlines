// Long-form copy for /services/:type pages (SEO audit 2026-12-10).
//
// The service pages were ~210 words each while blog posts on the same topic
// ran 1,000+ words, so Google tended to rank the blog guide instead of the
// page that actually books the job. This file adds the depth.
//
// Rules for editing:
//   - No dollar figures here. Prices on service pages are rendered from
//     src/lib/quote-engine.ts (same source as the calculator) so they can never
//     drift from what the calculator quotes.
//   - Only claim what the business already states elsewhere on the site
//     (Terms, FAQ, calculator). Ask the owner before adding new promises.

export type ServiceSection = { heading: string; paragraphs: string[] };
export type PricingMode = "hourly" | "packing" | "long-distance" | "custom";

export type ServiceContent = {
  /** Who this service is for — first section after the intro. */
  sections: ServiceSection[];
  /** Numbered steps shown under "How it works". */
  process: Array<{ title: string; text: string }>;
  /** Which price table to render from the quote engine. */
  pricing: PricingMode;
  /** Short paragraph shown above (or instead of) the price table. */
  pricingNote: string;
  /** Extra FAQs appended to the two in serviceData. */
  faqs: Array<{ q: string; a: string }>;
  /** Related city pages to link (slugs under /locations). */
  cities: string[];
};

export const serviceContent: Record<string, ServiceContent> = {
  residential: {
    sections: [
      {
        heading: "Home Moves Across Dallas–Fort Worth and Austin",
        paragraphs: [
          "Most of our work is families moving house: a 3-bedroom in Plano to a new build in Prosper, a townhome in Carrollton to a ranch home in Flower Mound, or a long-time Dallas homeowner downsizing to a condo. We run these moves out of our Carrollton headquarters on Belt Line Road, so our crews already know the North Texas suburbs, the HOA move-in rules, and which subdivisions have tight cul-de-sacs a full-size truck can't turn around in.",
          "Every residential job gets a move coordinator who stays with you from the quote to the last box. You'll know your crew size, arrival window, and the truck that's coming before move day — not a vague 'sometime in the morning.'",
        ],
      },
      {
        heading: "What Makes a Home Move Go Smoothly",
        paragraphs: [
          "The biggest time savers happen before the truck arrives: a walkthrough (video or in person) so we bring the right crew and truck, a plan for items that need disassembly like bed frames and sectionals, and a clear path at both homes. We pad and wrap every piece of furniture, protect floors and door frames, and load heavy items first so nothing shifts in transit.",
          "Texas heat matters too. From June through September we schedule early starts where we can, keep electronics and candles off the hottest part of the truck, and hydrate crews so the pace holds steady through the afternoon — that's what keeps a 6-hour move from turning into 9.",
        ],
      },
    ],
    process: [
      { title: "Get a price range", text: "Use the 2-minute calculator or call. We confirm details and send a written estimate." },
      { title: "Confirm your date", text: "Your coordinator locks the crew size, truck, and arrival window." },
      { title: "Moving day", text: "We protect floors, pad and wrap furniture, disassemble what's needed, and load." },
      { title: "Unload and set up", text: "Furniture goes in the room you choose, beds are reassembled, and we walk through with you before we leave." },
    ],
    pricing: "hourly",
    pricingNote: "Local home moves are billed by crew size and hours, plus a 10% fuel/travel charge. These ranges come straight from the same pricing engine as our calculator — your written estimate will be based on your actual inventory, stairs, and carry distance.",
    faqs: [
      { q: "Do you take apart and reassemble furniture?", a: "Yes. Bed frames, dining tables, desks, and most sectionals are disassembled and reassembled as part of the job at no separate charge — it's included in the hourly time." },
      { q: "What protection is included?", a: "All moves include basic valuation coverage at $0.60 per pound per article, as required for movers. Full replacement value protection is available for an additional fee — ask your coordinator to add it to your estimate." },
      { q: "Can you move me on a weekend?", a: "Yes. We work Monday through Saturday, 7am–9pm. Saturdays book up first from May through August, so reserve early if you need a weekend date." },
    ],
    cities: ["dallas", "plano", "frisco", "mckinney", "carrollton", "flower-mound", "southlake", "allen"],
  },

  apartment: {
    sections: [
      {
        heading: "Apartment and High-Rise Moves in Dallas",
        paragraphs: [
          "Apartment moves are a different job from house moves. The furniture is lighter, but the logistics are harder: reserved freight elevators, loading docks with time limits, gated garages a box truck can't clear, and leasing offices that won't let a crew in without a certificate of insurance (COI) on file. We handle Uptown and Downtown Dallas high-rises, Las Colinas and Addison mid-rises, and garden-style complexes across the suburbs.",
          "Send us your building's move-in rules and we'll take it from there — we request the COI from our insurer naming your property, and plan the crew and truck around the elevator window your building gives you.",
        ],
      },
      {
        heading: "Walk-Ups, Elevators and Long Carries",
        paragraphs: [
          "Third-floor walk-ups and long hallway carries add time, so we plan for them up front instead of surprising you on move day. If the walk from the truck to your door is long, we bring extra dollies and sometimes an extra mover, which usually costs less overall because the job finishes faster.",
          "Moving out at the end of a lease? We can pack the kitchen and closets the day before, so move-out day is just loading — and you can hand back the keys on time.",
        ],
      },
    ],
    process: [
      { title: "Share your building rules", text: "Elevator reservation, loading dock hours, and COI requirements for both buildings." },
      { title: "We send the COI", text: "Issued by our insurer to your property management, ahead of move day." },
      { title: "Protect and load", text: "Elevator pads, hallway protection, and padded furniture — loaded inside your reserved window." },
      { title: "Deliver and place", text: "Furniture placed room by room, beds reassembled, and a final walkthrough." },
    ],
    pricing: "hourly",
    pricingNote: "Apartment moves are billed by crew size and hours plus a 10% fuel/travel charge. Stairs add a flat charge per flight. Studio and 1-bedroom moves typically use a 2-mover crew.",
    faqs: [
      { q: "Can you provide a certificate of insurance (COI) for my building?", a: "Yes. Send us your property manager's COI requirements and we'll have our insurer issue it naming your building before move day. Ask for requirements from both your old and new buildings." },
      { q: "Do I pay extra for elevator time?", a: "There's no separate elevator fee — elevator time is part of the hourly job. Reserving the freight elevator for a set window is what keeps the move fast." },
      { q: "How long does a 1-bedroom apartment move take?", a: "Our calculator plans 4–6 hours for a 1-bedroom with a 2-mover crew. A ground-floor unit with good parking usually lands at the low end; a third-floor walk-up or a long garage carry pushes it toward the high end." },
    ],
    cities: ["dallas", "addison", "irving", "richardson", "plano", "carrollton"],
  },

  commercial: {
    sections: [
      {
        heading: "Office and Commercial Moves Around DFW",
        paragraphs: [
          "From a 5-desk suite in Addison to a multi-floor office in Las Colinas or Legacy West, a business move is measured in downtime. We plan commercial moves around your operating hours — evenings, weekends, or in phases — so your team leaves on Friday and sits down at working desks on Monday.",
          "You get one project manager who works directly with your office manager or facilities lead. They walk the space, build the move plan, and coordinate with both buildings for dock time, elevator reservations, and COIs.",
        ],
      },
      {
        heading: "Furniture Systems, Files and IT Equipment",
        paragraphs: [
          "We disassemble and reassemble cubicle systems, conference tables, and desks; crate and label file cabinets so records come out in order; and wrap monitors, printers, and workstations for transport. Each item is tagged to a room or desk number on the floor plan of the new space, so the crew can place it without asking.",
          "For servers and network racks, your IT team or vendor handles disconnection and reconnection; we handle the careful packing and transport in between.",
        ],
      },
    ],
    process: [
      { title: "Site walkthrough", text: "Your project manager surveys both locations and builds an inventory." },
      { title: "Move plan", text: "Labeling system, phasing, after-hours schedule, and building coordination." },
      { title: "Move window", text: "Pack, disassemble, transport, and reassemble — usually after hours." },
      { title: "Ready to work", text: "Desks, furniture, and labeled equipment placed per the floor plan." },
    ],
    pricing: "custom",
    pricingNote: "Commercial moves are quoted per project after a walkthrough, because the cost depends on headcount, furniture systems, IT equipment, and whether the move happens after hours or in phases. Call (254) 435-5877 to schedule a free site survey.",
    faqs: [
      { q: "Can you move our office on a weekend?", a: "Yes. Most of our office moves happen evenings or weekends so your business doesn't lose working days." },
      { q: "Do you provide a certificate of insurance for our building?", a: "Yes. We provide COIs for both the old and new buildings, issued to your property manager's requirements." },
      { q: "Can you store furniture between our lease dates?", a: "Yes. We offer climate-controlled storage, so if your new space isn't ready, furniture and equipment can be stored and delivered when it is." },
    ],
    cities: ["dallas", "addison", "irving", "plano", "richardson", "frisco"],
  },

  local: {
    sections: [
      {
        heading: "Local Movers Based in Carrollton, Serving All of DFW",
        paragraphs: [
          "A local move is anything under about 50 miles — Carrollton to Frisco, Dallas to Fort Worth, Lewisville to Plano. Because we're headquartered in Carrollton, most of North Texas is a short drive for our trucks, which keeps travel time (and your bill) down.",
          "Local moves are billed by the hour with a clear minimum, so you only pay for the time it actually takes. Many customers ask about flat-rate pricing — tell us when you request a quote and we'll quote it either way when your inventory is clear.",
        ],
      },
      {
        heading: "Short-Notice and Same-Day Moves",
        paragraphs: [
          "Lease fell through? Closing date moved? We keep room in the schedule for short-notice local moves and will tell you honestly whether we can make your date. Same-day availability depends on the day of the week and season — weekdays outside summer are your best chance.",
          "For small jobs — a few pieces of furniture, a storage unit clean-out, or loading a rental truck you're driving yourself — we also do labor-only moving: our crew loads or unloads, and you handle the driving.",
        ],
      },
    ],
    process: [
      { title: "Price range in 2 minutes", text: "Pick your home size and crew in the calculator, or call for a quote." },
      { title: "Book your window", text: "We confirm crew size, truck, and arrival time." },
      { title: "Move", text: "The clock starts when the crew arrives and stops when the last item is in." },
      { title: "Pay", text: "Final bill based on actual time, matching the rates on your estimate." },
    ],
    pricing: "hourly",
    pricingNote: "Hourly rates below come from our live pricing engine — the same numbers the calculator uses. Every local move has a 3-hour minimum and a 10% fuel/travel charge. Stairs, packing, and long carries add to the total.",
    faqs: [
      { q: "Do you do labor-only moves?", a: "Yes. If you've rented a truck or container, our crew can load or unload it for you. Call (254) 435-5877 to book labor-only help." },
      { q: "Can you move me today or tomorrow?", a: "Often, yes — it depends on the schedule. Call (254) 435-5877 rather than filling in the form for same-day or next-day moves so we can check crew availability right away." },
      { q: "Is a 3-person crew more expensive than 2?", a: "Per hour, yes, but it often costs less overall. A 3-mover crew typically finishes a 2–3 bedroom home much faster, so fewer billed hours can offset the higher rate." },
    ],
    cities: ["carrollton", "dallas", "fort-worth", "lewisville", "coppell", "addison", "denton", "arlington"],
  },

  "long-distance": {
    sections: [
      {
        heading: "Long-Distance Moves From Texas — On a Dedicated Truck",
        paragraphs: [
          "Most national van lines consolidate several customers onto one truck, which is why their delivery windows stretch to two weeks or more. We don't. Your belongings travel on a dedicated truck, loaded and driven by our crew, with no stops at other customers' homes. That's how we can give you a firm delivery window when you book.",
          "We move families from Dallas–Fort Worth to other states, plus in-state relocations between DFW, Austin, Houston, and San Antonio. Each long-distance move gets a single point of contact and GPS tracking so you always know where the truck is.",
        ],
      },
      {
        heading: "How Long-Distance Pricing Works",
        paragraphs: [
          "Moves over about 300 miles are priced by the volume of your shipment (cubic feet) and the distance, plus a fuel charge — not by the hour. That's why an accurate inventory matters: the more precise your list, the tighter your estimate. Our calculator's room-by-room mode adds up the cubic footage of your actual furniture.",
          "Texas moves between 50 and 300 miles — Dallas to Austin, Dallas to Houston, Fort Worth to San Antonio — are billed by the hour instead, warehouse to warehouse, at the same crew rates as a local move. Your estimate includes the crew's round-trip drive, so there are no surprises when the truck gets back.",
          "We offer binding estimates: once your inventory is confirmed, the price is locked unless you add items or services. Always get any estimate in writing — from us or anyone else.",
        ],
      },
    ],
    process: [
      { title: "Inventory", text: "Video walkthrough or room-by-room calculator to measure your shipment." },
      { title: "Written estimate", text: "Binding estimate available, with your delivery window in writing." },
      { title: "Pack and load", text: "Full or partial packing, then loading onto your dedicated truck." },
      { title: "Track and deliver", text: "GPS tracking in transit; the same crew delivers and places your furniture." },
    ],
    pricing: "long-distance",
    pricingNote: "For moves over 300 miles, the table below shows typical ranges for each home size, calculated with the same cubic-foot rates and 15% fuel charge as our calculator. Your exact price depends on your inventory, so use the room-by-room calculator or call for a binding estimate.",
    faqs: [
      { q: "How is a Dallas to Austin or Houston move priced?", a: "Moves of 50–300 miles are billed hourly, warehouse to warehouse, at our standard crew rates plus a 10% fuel charge. The estimate includes the crew's round-trip drive — about 8 hours for Dallas to Austin and 10 for Dallas to Houston. Pick your mileage in the calculator for a price range." },
      { q: "What is a binding estimate?", a: "A written price based on your confirmed inventory. If you don't add items or services, that's what you pay — no adjustment on delivery day." },
      { q: "Are you licensed for interstate moves?", a: "Yes. One World Van Lines is registered with the FMCSA under USDOT 2388619 and MC 820945. You can verify both numbers on the FMCSA website." },
    ],
    cities: ["dallas", "austin", "houston", "fort-worth", "plano", "frisco"],
  },

  packing: {
    sections: [
      {
        heading: "Professional Packing in DFW and Austin",
        paragraphs: [
          "Packing is where most of the time in a move goes — and where most damage starts. Our packers bring every material with them (boxes, paper, bubble wrap, wardrobe boxes, dish packs, and tape) and pack your home room by room, labeling every box with its room and contents so unpacking is fast.",
          "You can hand us the whole house, or just the rooms you dread: kitchens, china cabinets, books, and garages are the most common partial-packing requests.",
        ],
      },
      {
        heading: "Fragile, Valuable and Hard-to-Pack Items",
        paragraphs: [
          "Dishes are packed on edge in double-walled dish packs, glassware gets cell dividers, mirrors and framed art go in picture boxes or custom crates, and TVs are boxed or blanket-wrapped and strapped upright. Clothing goes straight from your closet into wardrobe boxes on hangers.",
          "Most full-home packing happens the day before the move, so loading day starts with everything ready. When we arrive at your new home, we can unpack too, so you're not living out of boxes for a month.",
        ],
      },
    ],
    process: [
      { title: "Choose full or partial", text: "Tell us which rooms you want packed and if you also want unpacking." },
      { title: "Packing day", text: "Usually the day before the move; we bring all materials." },
      { title: "Labeled and loaded", text: "Every box labeled by room and contents, then loaded on moving day." },
      { title: "Unpacking (optional)", text: "We unpack and put items where you want them." },
    ],
    pricing: "packing",
    pricingNote: "Packing is priced by the weight of what we pack, based on your home size. The ranges below are full-home packing for each home size, from the same pricing engine as our calculator; unpacking is priced the same way. Partial packing costs proportionally less.",
    faqs: [
      { q: "Do you pack the day before or on moving day?", a: "For most homes larger than 2 bedrooms we pack the day before so loading day starts on time. Small apartments can often be packed and loaded the same day." },
      { q: "Will you pack items I've already started?", a: "Yes. Partial packing is common — we'll finish the rooms you haven't gotten to and check that your boxes are sealed and safe to load." },
      { q: "Who is responsible if a box you packed is damaged?", a: "Items we pack are covered under your valuation plan. Our terms exclude items packed by the owner, so it's worth letting us pack anything fragile or valuable." },
    ],
    cities: ["dallas", "plano", "frisco", "southlake", "austin", "carrollton"],
  },

  storage: {
    sections: [
      {
        heading: "Storage That Fits Your Move Timeline",
        paragraphs: [
          "Closing dates and lease dates rarely line up. When there's a gap between moving out and moving in — a few days, a few weeks, or several months — we pick up your belongings, store them in a climate-controlled facility, and deliver them to your new home when you're ready. One company, one inventory, no renting a truck twice.",
          "Climate control matters in North Texas, where summer temperatures in a standard metal unit can warp wood furniture, damage electronics, and ruin photos and documents.",
        ],
      },
      {
        heading: "Inventory and Access",
        paragraphs: [
          "Everything that goes into storage is inventoried before it's stored, and it's covered under your valuation plan the whole time. If you need something out of storage before delivery, call us and we'll arrange access.",
          "Storage is also useful during home renovations, staging a home for sale, or for businesses between office leases.",
        ],
      },
    ],
    process: [
      { title: "Pick up", text: "We load your belongings and create an itemized inventory." },
      { title: "Store", text: "Climate-controlled storage for as long as you need — short or long term." },
      { title: "Schedule delivery", text: "Tell us your move-in date and we'll book the delivery crew." },
      { title: "Deliver", text: "Unloaded and placed in your new home, checked against the inventory." },
    ],
    pricing: "custom",
    pricingNote: "Storage is quoted with your move, based on how much you're storing and for how long. Call (254) 435-5877 or request a quote and mention storage, and we'll price the move-in, storage, and delivery together.",
    faqs: [
      { q: "How long can I store my things?", a: "As short as a few days or as long as you need. Short gaps between closing dates are the most common, but long-term storage is available too." },
      { q: "Is the storage climate-controlled?", a: "Yes. Our storage is climate-controlled to protect wood furniture, electronics, and documents from Texas heat and humidity." },
      { q: "Can businesses use your storage?", a: "Yes. Businesses use our storage for furniture and equipment between office leases or during renovations." },
    ],
    cities: ["dallas", "frisco", "plano", "carrollton", "houston", "austin"],
  },

  specialty: {
    sections: [
      {
        heading: "Pianos, Safes, Pool Tables and Antiques",
        paragraphs: [
          "Heavy and delicate items are where moving goes wrong — a gun safe on a staircase, a baby grand through a narrow doorway, a slate pool table that has to be re-leveled. These jobs need the right equipment and people who have done it before, not just extra muscle.",
          "Before the move we ask for the item's size, weight, and the path in and out of both homes (stairs, turns, door widths). That tells us the crew size and equipment to bring: piano boards and skids, stair-climbing dollies for safes, and crating materials for art and antiques.",
        ],
      },
      {
        heading: "How We Move Each Item",
        paragraphs: [
          "Upright pianos move intact on a piano dolly, wrapped in padded covers. Grand pianos are partly disassembled — lid, legs, and pedal lyre — then wrapped and strapped to a piano board on their side. Safes move on heavy-duty dollies or stair walkers with the door secured, and we protect floors along the whole route.",
          "Pool tables are disassembled, with the slate moved separately, and reassembled at the new home. Antiques and fine art are wrapped or custom-crated; tell us about anything irreplaceable during your quote so we can plan for it.",
        ],
      },
    ],
    process: [
      { title: "Describe the item", text: "Size, weight, and photos of the route in and out." },
      { title: "Plan equipment", text: "We choose the crew size, dollies, boards, or crating." },
      { title: "Protect and move", text: "Floors and walls protected; the item is wrapped, secured, and moved." },
      { title: "Place and reassemble", text: "Set where you want it; pianos and pool tables reassembled." },
    ],
    pricing: "custom",
    pricingNote: "Specialty items are quoted per item, because the cost depends on weight, stairs, and how tight the route is. Add them to your move estimate or book them on their own — call (254) 435-5877 with the item's details.",
    faqs: [
      { q: "Can you move just a piano or safe on its own?", a: "Yes. We move specialty items as part of a full move or as a standalone job." },
      { q: "Can you move a safe up or down stairs?", a: "Usually, yes. Tell us the safe's weight and the number of steps when you request a quote so we bring the right stair-climbing equipment and crew size." },
      { q: "Do you tune pianos after moving them?", a: "We don't tune pianos. Most pianos need tuning after any move as they settle into a new room's temperature and humidity, so we recommend booking a tuner a couple of weeks after delivery." },
    ],
    cities: ["dallas", "southlake", "plano", "frisco", "colleyville", "carrollton"],
  },
};
