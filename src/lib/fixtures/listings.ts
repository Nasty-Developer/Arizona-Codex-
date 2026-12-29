import type { Availability, Listing, ListingKind, PriceUnit, Rating, Schematic } from "@/lib/types";
import { CATEGORIES } from "./categories";

type Draft = Pick<Listing, "slug" | "kind" | "title" | "tagline" | "categorySlug" | "cityId" | "area"> &
  Partial<Omit<Listing, "slug" | "kind" | "title" | "tagline" | "categorySlug" | "cityId" | "area">>;

const BASE_TIME = Date.parse("2026-11-02T09:00:00.000Z");

function tintFor(categorySlug: string): [string, string] {
  return CATEGORIES.find((c) => c.slug === categorySlug)?.tint ?? ["#1B3358", "#2E5480"];
}

function mk(draft: Draft, index: number): Listing {
  const schematic: Schematic = draft.schematic ?? { tint: tintFor(draft.categorySlug), glyph: draft.title.slice(0, 3).toUpperCase() };
  const rating: Rating | null = draft.rating === undefined ? { value: 4.5, count: 24 } : draft.rating;
  return {
    id: `lst_${String(index + 1).padStart(3, "0")}`,
    priceInr: null,
    priceMaxInr: null,
    priceUnit: null,
    rating,
    availability: "available" as Availability,
    tags: [],
    description: "",
    highlights: [],
    status: "approved",
    featured: false,
    businessSlug: null,
    ...draft,
    schematic,
    createdAt: new Date(BASE_TIME - index * 86_400_000).toISOString(),
  };
}

const price = (value: number, unit: PriceUnit) => ({ priceInr: value, priceUnit: unit });

const DRAFTS: Draft[] = [
  /* ---------------- Home services ---------------- */
  {
    slug: "copperline-home-care", kind: "service", title: "Copperline Home Care",
    tagline: "Deep cleaning for apartments and small offices.",
    categorySlug: "home-services", cityId: "mumbai", area: "West Ridge",
    description: "A two-person crew that works room by room, with a checklist you approve before they start. Demo listing: no real booking is created.",
    highlights: ["2 to 4 hour visit", "Bring own supplies", "Same-week slots in demo data"],
    tags: ["deep clean", "kitchen", "bathroom", "move-out"], featured: true,
    businessSlug: "copperline-home", schematic: { tint: tintFor("home-services"), glyph: "CLC" },
    ...price(2499, "visit"),
  },
  {
    slug: "northline-cleaning-co", kind: "service", title: "Northline Cleaning Co",
    tagline: "Weekly upkeep for rented flats.",
    categorySlug: "home-services", cityId: "pune", area: "Riverfront",
    description: "Recurring cleaning with a fixed scope so the price stays predictable. Demo listing.",
    highlights: ["Weekly or fortnightly", "Fixed scope", "Invoice preview"],
    tags: ["recurring", "apartment"], ...price(1199, "visit"), rating: { value: 4.3, count: 18 },
  },
  {
    slug: "everyday-help-collective", kind: "service", title: "Everyday Help Collective",
    tagline: "Background-verified help, booked in blocks.",
    categorySlug: "home-services", cityId: "bengaluru", area: "Lake View",
    description: "Book help in two-hour blocks for errands, tidying and kitchen prep. Verification shown here is a simulated state only.",
    highlights: ["2 hour blocks", "Simulated verification state", "No address collection"],
    tags: ["errands", "tidying"], ...price(650, "hour"), rating: { value: 4.6, count: 41 },
  },
  {
    slug: "balcony-beyond-garden-care", kind: "service", title: "Balcony & Beyond",
    tagline: "Small-space garden care and plant rescue.",
    categorySlug: "home-services", cityId: "mumbai", area: "North Gardens",
    description: "Repotting, pruning and a simple care plan for balconies and windowsills. Demo listing.",
    highlights: ["Balcony scale", "Care plan included"], tags: ["plants", "garden"],
    ...price(1499, "visit"), rating: { value: 4.4, count: 12 },
  },

  /* ---------------- Repairs ---------------- */
  {
    slug: "meridian-cooling", kind: "business", title: "Meridian Cooling",
    tagline: "AC servicing, gas checks and installations.",
    categorySlug: "repairs", cityId: "mumbai", area: "Mill Quarter",
    description: "Split and window AC specialists. The demo request flow records an enquiry locally and sends nothing.",
    highlights: ["Service from ₹699", "Two-visit repair preview", "Simulated licence status"],
    tags: ["ac repair", "cooling", "gas refill", "installation"], featured: true,
    businessSlug: "meridian-cooling", ...price(699, "visit"), rating: { value: 4.7, count: 63 },
    schematic: { tint: tintFor("repairs"), glyph: "AC" },
  },
  {
    slug: "fixlane-appliance-repair", kind: "service", title: "Fixlane Appliance Repair",
    tagline: "Washing machines, fridges and microwaves.",
    categorySlug: "repairs", cityId: "mumbai", area: "Harbour Line",
    description: "Diagnosis first, quote second, repair only after you approve. Demo listing.",
    highlights: ["Diagnosis visit", "Quote before repair"], tags: ["washing machine", "fridge", "microwave"],
    ...price(499, "visit"), rating: { value: 4.2, count: 29 },
  },
  {
    slug: "circuit-and-co-electricals", kind: "service", title: "Circuit & Co Electricals",
    tagline: "Wiring, fixtures and safety checks.",
    categorySlug: "repairs", cityId: "pune", area: "Hill Road",
    description: "Licensed-electrical work described as a simulated credential in this prototype. Demo listing.",
    highlights: ["Fixture installs", "Load check", "Simulated credential"],
    tags: ["electrician", "wiring", "lighting"], ...price(899, "visit"), rating: { value: 4.5, count: 22 },
  },
  {
    slug: "pipewright-plumbing", kind: "service", title: "Pipewright Plumbing",
    tagline: "Leaks, blockages and bathroom fittings.",
    categorySlug: "repairs", cityId: "mumbai", area: "Sea Link South",
    description: "Same-day leak response in the demo data. No real dispatch happens. Demo listing.",
    highlights: ["Leak response", "Fittings replaced"], tags: ["plumbing", "leak", "blockage"],
    ...price(749, "visit"), rating: { value: 4.1, count: 17 },
  },

  /* ---------------- Food ---------------- */
  {
    slug: "third-wave-tiffin", kind: "restaurant", title: "Third Wave Tiffin",
    tagline: "Home-style thalis, two sittings a day.",
    categorySlug: "food", cityId: "mumbai", area: "Mill Quarter",
    description: "A rotating weekly thali menu with a fixed lunch and dinner sitting. Demo restaurant: no real delivery.",
    highlights: ["Rotating menu", "Veg and non-veg thali", "No delivery promise"],
    tags: ["thali", "lunch", "home-style"], featured: true, businessSlug: "third-wave-tiffin",
    ...price(260, "plate"), rating: { value: 4.6, count: 88 },
    schematic: { tint: tintFor("food"), glyph: "TWT" },
  },
  {
    slug: "saffron-ledger-kitchen", kind: "restaurant", title: "Saffron Ledger Kitchen",
    tagline: "Coastal plates, small menu, cooked to order.",
    categorySlug: "food", cityId: "mumbai", area: "West Ridge",
    description: "A twelve-item menu that changes with the week. Demo restaurant.",
    highlights: ["12 items", "Cooked to order"], tags: ["coastal", "seafood", "dinner"],
    ...price(420, "plate"), rating: { value: 4.4, count: 54 },
  },
  {
    slug: "the-quiet-grill", kind: "restaurant", title: "The Quiet Grill",
    tagline: "Grills and skewers, low-noise seating.",
    categorySlug: "food", cityId: "mumbai", area: "Sea Link South",
    description: "Charcoal grills with a quieter dining room. Demo restaurant.",
    highlights: ["Charcoal grill", "Quiet seating"], tags: ["grill", "kebabs", "dinner"],
    ...price(480, "plate"), rating: { value: 4.3, count: 37 },
  },
  {
    slug: "marine-bakehouse", kind: "restaurant", title: "Marine Bakehouse",
    tagline: "Sourdough, buns and slow coffee.",
    categorySlug: "food", cityId: "mumbai", area: "Harbour Line",
    description: "A bakery counter with a short breakfast menu. Demo restaurant.",
    highlights: ["Bakes daily", "Breakfast counter"], tags: ["bakery", "coffee", "breakfast"],
    ...price(180, "item"), rating: { value: 4.7, count: 96 },
  },
  {
    slug: "curry-note-kitchen", kind: "restaurant", title: "Curry Note Kitchen",
    tagline: "Regional curries, one pot at a time.",
    categorySlug: "food", cityId: "pune", area: "Old Town",
    description: "Small-batch curries with a rotating regional theme. Demo restaurant.",
    highlights: ["Regional rotation", "Small batch"], tags: ["curry", "regional", "lunch"],
    ...price(310, "plate"), rating: { value: 4.2, count: 31 },
  },
  {
    slug: "green-bowl-canteen", kind: "restaurant", title: "Green Bowl Canteen",
    tagline: "Vegetarian bowls and salads.",
    categorySlug: "food", cityId: "bengaluru", area: "Cantonment",
    description: "Build-your-own bowls with clearly labelled dietary tags in the fixture. Demo restaurant.",
    highlights: ["Vegan options labelled", "Build a bowl"], tags: ["vegetarian", "vegan", "salad", "bowls"],
    ...price(290, "plate"), rating: { value: 4.5, count: 44 },
  },

  /* ---------------- Shopping ---------------- */
  {
    slug: "harbour-loom-cotton-shirt", kind: "product", title: "Harbour Loom Cotton Shirt",
    tagline: "Heavy cotton, boxy fit, three colours.",
    categorySlug: "shopping", cityId: "mumbai", area: "Mill Quarter",
    description: "Woven cotton shirt with a relaxed cut. Sample price in INR; no shipping commitment is made.",
    highlights: ["100% cotton", "Three variants", "Sample price"],
    tags: ["shirt", "cotton", "clothing"], businessSlug: "harbour-loom",
    ...price(1890, "item"), rating: { value: 4.4, count: 26 },
    schematic: { tint: tintFor("shopping"), glyph: "HL" },
  },
  {
    slug: "studio-nine-ceramic-mug-set", kind: "product", title: "Studio Nine Ceramic Mug Set",
    tagline: "Four stoneware mugs, matte glaze.",
    categorySlug: "shopping", cityId: "mumbai", area: "West Ridge",
    description: "Small-batch stoneware in a matte glaze. Demo product.",
    highlights: ["Set of four", "Matte glaze"], tags: ["ceramic", "mugs", "kitchen"],
    ...price(1450, "item"), rating: { value: 4.6, count: 19 },
  },
  {
    slug: "lantern-and-loom-floor-lamp", kind: "product", title: "Lantern & Loom Floor Lamp",
    tagline: "Linen shade, warm dimmable light.",
    categorySlug: "shopping", cityId: "mumbai", area: "North Gardens",
    description: "A reading lamp with a linen shade and a warm dimmer. Demo product.",
    highlights: ["Dimmable", "Linen shade"], tags: ["lamp", "lighting", "home"],
    ...price(4200, "item"), rating: { value: 4.3, count: 11 },
  },
  {
    slug: "ridge-runner-running-shoes", kind: "product", title: "Ridge Runner Running Shoes",
    tagline: "Everyday trainers with a firm heel.",
    categorySlug: "shopping", cityId: "pune", area: "Tech Park East",
    description: "Neutral trainers built for pavement mileage. Demo product.",
    highlights: ["Neutral support", "Six sizes"], tags: ["shoes", "running", "sport"],
    ...price(3290, "item"), rating: { value: 4.2, count: 34 },
  },
  {
    slug: "paper-kite-notebook-trio", kind: "product", title: "Paper Kite Notebook Trio",
    tagline: "Three ruled notebooks, 120 gsm.",
    categorySlug: "shopping", cityId: "mumbai", area: "Harbour Line",
    description: "Stitched notebooks with paper heavy enough for fountain pens. Demo product.",
    highlights: ["120 gsm paper", "Stitched binding"], tags: ["stationery", "notebook", "paper"],
    ...price(690, "item"), rating: { value: 4.8, count: 52 },
  },
  {
    slug: "salt-flat-cold-brew-kit", kind: "product", title: "Salt Flat Cold Brew Kit",
    tagline: "Coarse ground coffee and a glass carafe.",
    categorySlug: "shopping", cityId: "bengaluru", area: "Silicon Belt",
    description: "Everything for a 12-hour cold brew at home. Demo product.",
    highlights: ["250 g coffee", "Glass carafe"], tags: ["coffee", "cold brew", "kitchen"],
    ...price(1250, "item"), rating: { value: 4.5, count: 23 },
  },
  {
    slug: "noonmark-wristwatch", kind: "product", title: "Noonmark Wristwatch",
    tagline: "Quartz movement, brushed steel case.",
    categorySlug: "shopping", cityId: "mumbai", area: "Sea Link South",
    description: "A simple three-hand watch on a steel bracelet. Demo product.",
    highlights: ["Quartz movement", "Steel bracelet"], tags: ["watch", "accessories"],
    ...price(5400, "item"), rating: { value: 4.1, count: 9 },
  },
  {
    slug: "copperline-chef-knife", kind: "product", title: "Copperline Chef Knife",
    tagline: "8 inch blade, balanced handle.",
    categorySlug: "shopping", cityId: "mumbai", area: "West Ridge",
    description: "A general-purpose kitchen knife for everyday prep. Demo product.",
    highlights: ["8 inch blade", "Full tang"], tags: ["knife", "kitchen", "cooking"],
    ...price(2650, "item"), rating: { value: 4.6, count: 16 },
  },
  {
    slug: "quiet-hours-desk-lamp", kind: "product", title: "Quiet Hours Desk Lamp",
    tagline: "Focused light, no glare on screens.",
    categorySlug: "shopping", cityId: "bengaluru", area: "Lake View",
    description: "A desk lamp with a shielded diffuser for screen work. Demo product.",
    highlights: ["Shielded diffuser", "Three brightness steps"], tags: ["lamp", "desk", "office"],
    ...price(3100, "item"), rating: { value: 4.4, count: 14 },
  },
  {
    slug: "coastline-linen-bedding", kind: "product", title: "Coastline Linen Bedding",
    tagline: "Stonewashed linen, queen size.",
    categorySlug: "shopping", cityId: "mumbai", area: "North Gardens",
    description: "A breathable linen set that softens with washing. Demo product.",
    highlights: ["Queen size", "Stonewashed"], tags: ["bedding", "linen", "home"],
    ...price(6900, "item"), rating: { value: 4.7, count: 21 }, availability: "limited",
  },

  /* ---------------- Creative / freelance ---------------- */
  {
    slug: "paper-kite-studio", kind: "freelancer", title: "Paper Kite Studio",
    tagline: "Brand identity for small teams.",
    categorySlug: "creative", cityId: "mumbai", area: "Mill Quarter",
    description: "Identity systems, type choices and a compact usage guide. Demo profile: no real hiring.",
    highlights: ["2 to 4 week project", "Identity + guide"], tags: ["branding", "logo", "designer"],
    featured: true, ...price(45000, "project"), priceMaxInr: 120000,
    rating: { value: 4.8, count: 17 },
  },
  {
    slug: "nine-yard-type", kind: "freelancer", title: "Nine Yard Type",
    tagline: "Packaging and typography.",
    categorySlug: "creative", cityId: "mumbai", area: "West Ridge",
    description: "Print-led packaging work with production-ready files. Demo profile.",
    highlights: ["Print ready", "3 week project"], tags: ["packaging", "typography", "print"],
    ...price(38000, "project"), priceMaxInr: 90000, rating: { value: 4.5, count: 12 },
  },
  {
    slug: "anvil-and-ink", kind: "freelancer", title: "Anvil & Ink",
    tagline: "Product copy and landing pages.",
    categorySlug: "creative", cityId: "pune", area: "Riverfront",
    description: "Copy for product pages, onboarding and launch emails. Demo profile.",
    highlights: ["Per page pricing", "1 week turnaround"], tags: ["copywriting", "content", "writer"],
    ...price(9000, "project"), priceMaxInr: 30000, rating: { value: 4.4, count: 15 },
  },
  {
    slug: "frame-theory", kind: "freelancer", title: "Frame Theory",
    tagline: "Product photography, studio or on site.",
    categorySlug: "creative", cityId: "mumbai", area: "Harbour Line",
    description: "Catalogue and lifestyle photography with retouching included. Demo profile.",
    highlights: ["Day rate", "Retouching included"], tags: ["photography", "product", "studio"],
    ...price(18000, "project"), priceMaxInr: 45000, rating: { value: 4.6, count: 8 },
  },
  {
    slug: "loop-motion", kind: "freelancer", title: "Loop Motion",
    tagline: "Short-form video editing.",
    categorySlug: "creative", cityId: "bengaluru", area: "Cantonment",
    description: "Edits for social cuts and product films. Demo profile.",
    highlights: ["8 videos per pack", "2 revisions"], tags: ["video", "editing", "motion"],
    ...price(22000, "project"), priceMaxInr: 60000, rating: { value: 4.3, count: 11 },
  },
  {
    slug: "small-hours-ux", kind: "freelancer", title: "Small Hours UX",
    tagline: "Usability audits for early products.",
    categorySlug: "creative", cityId: "pune", area: "Tech Park East",
    description: "A structured audit with prioritised fixes and a walkthrough call. Demo profile.",
    highlights: ["Audit report", "Walkthrough call"], tags: ["ux", "audit", "research"],
    ...price(28000, "project"), priceMaxInr: 55000, rating: { value: 4.7, count: 6 },
  },
  {
    slug: "rao-frontend-builds", kind: "freelancer", title: "Rao Frontend Builds",
    tagline: "React and Next.js implementation.",
    categorySlug: "creative", cityId: "bengaluru", area: "Silicon Belt",
    description: "Frontend implementation from design files, with accessibility checks. Demo profile.",
    highlights: ["Weekly sprints", "Accessibility pass"], tags: ["frontend", "react", "nextjs", "developer"],
    ...price(60000, "project"), priceMaxInr: 180000, rating: { value: 4.5, count: 9 },
  },

  /* ---------------- Health ---------------- */
  {
    slug: "align-physio-studio", kind: "service", title: "Align Physio Studio",
    tagline: "One-to-one physiotherapy sessions.",
    categorySlug: "health", cityId: "mumbai", area: "West Ridge",
    description: "Assessment and follow-up sessions for desk-related pain. Demo listing, not medical advice.",
    highlights: ["45 minute session", "Assessment first"], tags: ["physio", "back pain", "rehab"],
    ...price(1200, "visit"), rating: { value: 4.6, count: 27 },
  },
  {
    slug: "calm-cadence-yoga", kind: "service", title: "Calm Cadence Yoga",
    tagline: "Small-group morning classes.",
    categorySlug: "health", cityId: "pune", area: "Hill Road",
    description: "Six-person classes with a fixed weekly sequence. Demo listing.",
    highlights: ["Max 6 people", "Morning slots"], tags: ["yoga", "mobility", "class"],
    ...price(450, "person"), rating: { value: 4.5, count: 33 },
  },
  {
    slug: "breathe-easy-nutrition", kind: "service", title: "Breathe Easy Nutrition",
    tagline: "Practical diet plans, no supplements.",
    categorySlug: "health", cityId: "mumbai", area: "North Gardens",
    description: "A four-week plan built around food you already eat. Demo listing, not medical advice.",
    highlights: ["4 week plan", "Two reviews"], tags: ["nutrition", "diet", "plan"],
    ...price(3500, "project"), rating: { value: 4.2, count: 14 },
  },
  {
    slug: "the-grooming-room", kind: "business", title: "The Grooming Room",
    tagline: "Barber chair, walk-in friendly.",
    categorySlug: "beauty", cityId: "mumbai", area: "Harbour Line",
    description: "Haircuts and beard work with a small team. Demo business.",
    highlights: ["Walk-ins", "Four chairs"], tags: ["barber", "haircut", "grooming"],
    businessSlug: "grooming-room", ...price(550, "person"), rating: { value: 4.4, count: 61 },
  },

  /* ---------------- Learning ---------------- */
  {
    slug: "numberline-maths-tutoring", kind: "service", title: "Numberline Maths Tutoring",
    tagline: "School maths, two sessions a week.",
    categorySlug: "learning", cityId: "mumbai", area: "Mill Quarter",
    description: "Small-group maths coaching with weekly practice sets. Demo listing.",
    highlights: ["Twice weekly", "Practice sets"], tags: ["maths", "tutoring", "school"],
    ...price(2400, "project"), rating: { value: 4.6, count: 20 },
  },
  {
    slug: "speak-clear-english", kind: "service", title: "Speak Clear English",
    tagline: "Speaking practice for interviews.",
    categorySlug: "learning", cityId: "pune", area: "Old Town",
    description: "Eight sessions of guided speaking practice. Demo listing.",
    highlights: ["8 sessions", "Interview drills"], tags: ["english", "speaking", "coaching"],
    ...price(4800, "project"), rating: { value: 4.3, count: 13 },
  },
  {
    slug: "studio-sketch-art-classes", kind: "service", title: "Studio Sketch",
    tagline: "Weekend drawing classes.",
    categorySlug: "learning", cityId: "mumbai", area: "West Ridge",
    description: "Foundational drawing with materials included. Demo listing.",
    highlights: ["Materials included", "Weekends"], tags: ["drawing", "art", "class"],
    ...price(900, "person"), rating: { value: 4.7, count: 18 },
  },

  /* ---------------- Events ---------------- */
  {
    slug: "lantern-events-co", kind: "service", title: "Lantern Events Co",
    tagline: "Small weddings and private dinners.",
    categorySlug: "events", cityId: "mumbai", area: "Sea Link South",
    description: "Planning and decor for gatherings under 120 people. Demo listing.",
    highlights: ["Up to 120 guests", "Decor included"], tags: ["events", "wedding", "decor", "planner"],
    ...price(85000, "project"), rating: { value: 4.4, count: 9 },
  },
  {
    slug: "sound-field-audio", kind: "service", title: "Sound Field Audio",
    tagline: "Sound and lighting for rooms.",
    categorySlug: "events", cityId: "pune", area: "Tech Park East",
    description: "Sound reinforcement and lighting for indoor venues. Demo listing.",
    highlights: ["Day rate", "Setup included"], tags: ["sound", "lighting", "av"],
    ...price(16000, "project"), rating: { value: 4.2, count: 7 },
  },

  /* ---------------- Beauty ---------------- */
  {
    slug: "at-home-glow", kind: "service", title: "At Home Glow",
    tagline: "At-home facial and grooming visits.",
    categorySlug: "beauty", cityId: "mumbai", area: "North Gardens",
    description: "A single-visit facial service with products included. Demo listing; no home address is collected.",
    highlights: ["Single visit", "Products included"], tags: ["facial", "at home", "grooming"],
    ...price(1800, "visit"), rating: { value: 4.3, count: 25 },
  },
  {
    slug: "silver-scissors-salon", kind: "business", title: "Silver Scissors Salon",
    tagline: "Salon with four stylists.",
    categorySlug: "beauty", cityId: "mumbai", area: "Harbour Line",
    description: "Cut, colour and styling in a small salon. Demo business.",
    highlights: ["Four stylists", "Appointment preview"], tags: ["salon", "styling", "colour"],
    businessSlug: "silver-scissors", ...price(1400, "person"), rating: { value: 4.5, count: 48 },
  },
];

export const LISTINGS: Listing[] = DRAFTS.map(mk);

export const LISTINGS_BY_SLUG = new Map(LISTINGS.map((l) => [l.slug, l]));

export const FEATURED = LISTINGS.filter((l) => l.featured);

export function listingBySlug(slug: string): Listing | null {
  return LISTINGS_BY_SLUG.get(slug) ?? null;
}

export function listingsByCategory(slug: string): Listing[] {
  return LISTINGS.filter((l) => l.categorySlug === slug);
}

export function listingsByKind(kind: ListingKind): Listing[] {
  return LISTINGS.filter((l) => l.kind === kind);
}

export function listingsInCity(cityId: string): Listing[] {
  return LISTINGS.filter((l) => l.cityId === cityId);
}
