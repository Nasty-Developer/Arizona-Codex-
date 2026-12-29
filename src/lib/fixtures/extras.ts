import type {
  BusinessProfile,
  FreelancerProfile,
  MenuItem,
  ProductVariant,
  Review,
} from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Business profiles                                                   */
/* ------------------------------------------------------------------ */

export const BUSINESSES: BusinessProfile[] = [
  {
    slug: "meridian-cooling",
    name: "Meridian Cooling",
    categorySlug: "repairs",
    cityId: "mumbai",
    area: "Mill Quarter",
    about:
      "Two vans and a small bench team working on split and window units. This profile is demo data: no real workshop, phone number or licence is shown.",
    hours: [
      { day: "Mon to Fri", label: "9:00 – 19:00 (sample)" },
      { day: "Saturday", label: "10:00 – 16:00 (sample)" },
      { day: "Sunday", label: "Closed (sample)" },
    ],
    serviceAreas: ["Mill Quarter", "Harbour Line", "West Ridge"],
    verification: "sample-verified",
    listingSlugs: ["meridian-cooling"],
  },
  {
    slug: "copperline-home",
    name: "Copperline Home Care",
    categorySlug: "home-services",
    cityId: "mumbai",
    area: "West Ridge",
    about: "A cleaning crew of six working fixed routes across three neighbourhoods. Demo profile.",
    hours: [
      { day: "Mon to Sat", label: "8:00 – 18:00 (sample)" },
      { day: "Sunday", label: "Limited slots (sample)" },
    ],
    serviceAreas: ["West Ridge", "North Gardens", "Mill Quarter"],
    verification: "in-review",
    listingSlugs: ["copperline-home-care"],
  },
  {
    slug: "third-wave-tiffin",
    name: "Third Wave Tiffin",
    categorySlug: "food",
    cityId: "mumbai",
    area: "Mill Quarter",
    about: "A kitchen running two sittings a day with a weekly rotating menu. Demo profile.",
    hours: [
      { day: "Lunch", label: "12:00 – 15:00 (sample)" },
      { day: "Dinner", label: "19:00 – 22:00 (sample)" },
    ],
    serviceAreas: ["Mill Quarter", "Harbour Line"],
    verification: "sample-verified",
    listingSlugs: ["third-wave-tiffin"],
  },
  {
    slug: "harbour-loom",
    name: "Harbour Loom",
    categorySlug: "shopping",
    cityId: "mumbai",
    area: "Mill Quarter",
    about: "A small clothing label working with two weaving units. Demo profile.",
    hours: [{ day: "Mon to Sat", label: "11:00 – 20:00 (sample)" }],
    serviceAreas: ["Mill Quarter"],
    verification: "not-submitted",
    listingSlugs: ["harbour-loom-cotton-shirt"],
  },
  {
    slug: "grooming-room",
    name: "The Grooming Room",
    categorySlug: "beauty",
    cityId: "mumbai",
    area: "Harbour Line",
    about: "Four chairs, walk-ins welcome, appointments recommended. Demo profile.",
    hours: [{ day: "Tue to Sun", label: "10:00 – 21:00 (sample)" }],
    serviceAreas: ["Harbour Line", "Sea Link South"],
    verification: "in-review",
    listingSlugs: ["the-grooming-room"],
  },
  {
    slug: "silver-scissors",
    name: "Silver Scissors Salon",
    categorySlug: "beauty",
    cityId: "mumbai",
    area: "Harbour Line",
    about: "Cut, colour and styling with four stylists. Demo profile.",
    hours: [{ day: "Mon to Sun", label: "10:00 – 20:00 (sample)" }],
    serviceAreas: ["Harbour Line", "Mill Quarter"],
    verification: "sample-verified",
    listingSlugs: ["silver-scissors-salon"],
  },
];

export const BUSINESS_BY_SLUG = new Map(BUSINESSES.map((b) => [b.slug, b]));

/* ------------------------------------------------------------------ */
/* Restaurant menus                                                    */
/* ------------------------------------------------------------------ */

const menu = (
  restaurantSlug: string,
  section: string,
  name: string,
  description: string,
  priceInr: number,
  dietary: MenuItem["dietary"] = [],
  i = 0,
): MenuItem => ({
  id: `${restaurantSlug}_${section.toLowerCase().replace(/\s+/g, "-")}_${i}`,
  restaurantSlug,
  section,
  name,
  description,
  priceInr,
  dietary,
});

export const MENU_ITEMS: MenuItem[] = [
  menu("third-wave-tiffin", "Thali", "Weekday veg thali", "Two sabzis, dal, rice, three rotis, salad.", 260, ["veg"], 1),
  menu("third-wave-tiffin", "Thali", "Weekday non-veg thali", "One chicken curry, dal, rice, three rotis.", 320, [], 2),
  menu("third-wave-tiffin", "Thali", "Jain thali", "No onion or garlic, same structure.", 280, ["veg", "jain"], 3),
  menu("third-wave-tiffin", "Extras", "Extra rotis (2)", "Whole wheat, made to order.", 40, ["veg"], 4),
  menu("third-wave-tiffin", "Extras", "Curd bowl", "Set curd with roasted cumin.", 50, ["veg", "gluten-free"], 5),

  menu("saffron-ledger-kitchen", "Small plates", "Kokum prawn", "Prawns tossed with kokum and curry leaf.", 480, ["gluten-free"], 1),
  menu("saffron-ledger-kitchen", "Small plates", "Bombil fry", "Semolina crust, lime on the side.", 420, [], 2),
  menu("saffron-ledger-kitchen", "Mains", "Coastal fish curry", "Coconut and tamarind base, served with rice.", 520, ["gluten-free"], 3),
  menu("saffron-ledger-kitchen", "Mains", "Vegetable moilee", "Coconut milk, winter vegetables.", 380, ["veg", "gluten-free"], 4),
  menu("saffron-ledger-kitchen", "Dessert", "Coconut custard", "Baked, served warm.", 220, ["veg", "gluten-free"], 5),

  menu("the-quiet-grill", "Grill", "Chicken skewers", "Charcoal grilled, two marinades.", 420, [], 1),
  menu("the-quiet-grill", "Grill", "Paneer skewers", "Hung curd marinade.", 380, ["veg"], 2),
  menu("the-quiet-grill", "Grill", "Lamb chops", "Slow grilled, four pieces.", 640, [], 3),
  menu("the-quiet-grill", "Sides", "Charred corn", "Butter, chilli, lime.", 180, ["veg", "gluten-free"], 4),

  menu("marine-bakehouse", "Bread", "Country sourdough", "900 g loaf, baked daily.", 320, ["veg"], 1),
  menu("marine-bakehouse", "Bread", "Burger buns (4)", "Soft milk buns.", 160, ["veg"], 2),
  menu("marine-bakehouse", "Breakfast", "Egg bun", "Bun, egg, cheese, pepper.", 180, [], 3),
  menu("marine-bakehouse", "Coffee", "Slow filter coffee", "Single origin, brewed to order.", 160, ["veg", "gluten-free"], 4),

  menu("curry-note-kitchen", "Curries", "Kolhapuri mutton", "Dry, hot, served with jowar roti.", 480, [], 1),
  menu("curry-note-kitchen", "Curries", "Malvani chicken", "Coconut forward, medium heat.", 420, ["gluten-free"], 2),
  menu("curry-note-kitchen", "Curries", "Peanut vegetable", "Seasonal vegetables, crushed peanut.", 340, ["veg", "vegan"], 3),

  menu("green-bowl-canteen", "Bowls", "Grain bowl", "Millet, roast vegetables, tahini.", 290, ["veg", "vegan"], 1),
  menu("green-bowl-canteen", "Bowls", "Paneer bowl", "Brown rice, paneer, mint chutney.", 320, ["veg"], 2),
  menu("green-bowl-canteen", "Salads", "Crunch salad", "Cabbage, carrot, seeds, lemon dressing.", 260, ["veg", "vegan", "gluten-free"], 3),
];

export const MENU_BY_RESTAURANT = MENU_ITEMS.reduce<Record<string, MenuItem[]>>((acc, item) => {
  const list = acc[item.restaurantSlug] ?? [];
  list.push(item);
  acc[item.restaurantSlug] = list;
  return acc;
}, {});

export function menuSections(restaurantSlug: string): Array<{ section: string; items: MenuItem[] }> {
  const items = MENU_BY_RESTAURANT[restaurantSlug] ?? [];
  const order: string[] = [];
  const grouped = new Map<string, MenuItem[]>();
  for (const item of items) {
    if (!grouped.has(item.section)) {
      grouped.set(item.section, []);
      order.push(item.section);
    }
    grouped.get(item.section)!.push(item);
  }
  return order.map((section) => ({ section, items: grouped.get(section) ?? [] }));
}

/* ------------------------------------------------------------------ */
/* Product variants                                                    */
/* ------------------------------------------------------------------ */

export const PRODUCT_VARIANTS: ProductVariant[] = [
  { id: "var_shirt_stone", listingSlug: "harbour-loom-cotton-shirt", label: "Stone grey / M", priceDeltaInr: 0, availability: "available" },
  { id: "var_shirt_mid", listingSlug: "harbour-loom-cotton-shirt", label: "Midnight / M", priceDeltaInr: 0, availability: "available" },
  { id: "var_shirt_sand", listingSlug: "harbour-loom-cotton-shirt", label: "Sand / L", priceDeltaInr: 120, availability: "limited" },
  { id: "var_mug_natural", listingSlug: "studio-nine-ceramic-mug-set", label: "Natural glaze", priceDeltaInr: 0, availability: "available" },
  { id: "var_mug_charcoal", listingSlug: "studio-nine-ceramic-mug-set", label: "Charcoal glaze", priceDeltaInr: 150, availability: "available" },
  { id: "var_shoe_8", listingSlug: "ridge-runner-running-shoes", label: "UK 8", priceDeltaInr: 0, availability: "available" },
  { id: "var_shoe_9", listingSlug: "ridge-runner-running-shoes", label: "UK 9", priceDeltaInr: 0, availability: "available" },
  { id: "var_shoe_10", listingSlug: "ridge-runner-running-shoes", label: "UK 10", priceDeltaInr: 0, availability: "unavailable" },
  { id: "var_bed_queen", listingSlug: "coastline-linen-bedding", label: "Queen / Sand", priceDeltaInr: 0, availability: "limited" },
  { id: "var_bed_king", listingSlug: "coastline-linen-bedding", label: "King / Sand", priceDeltaInr: 900, availability: "available" },
];

export function variantsFor(slug: string): ProductVariant[] {
  return PRODUCT_VARIANTS.filter((v) => v.listingSlug === slug);
}

/* ------------------------------------------------------------------ */
/* Freelancer profiles                                                 */
/* ------------------------------------------------------------------ */

export const FREELANCERS: FreelancerProfile[] = [
  {
    listingSlug: "paper-kite-studio",
    skills: ["Brand identity", "Logo", "Type", "Guidelines"],
    portfolio: [
      { id: "pk_1", title: "Coastal retail identity", summary: "Wordmark, packaging and a 12-page guide.", tint: ["#1B3358", "#2E5480"] },
      { id: "pk_2", title: "Studio rebrand", summary: "Naming, identity and a one-page system.", tint: ["#2C2B4A", "#4E4C7A"] },
      { id: "pk_3", title: "Cafe menu system", summary: "Type pairing and a printable menu grid.", tint: ["#2A3550", "#4A5E82"] },
    ],
    budgetMinInr: 45000,
    budgetMaxInr: 120000,
    turnaroundDays: 21,
  },
  {
    listingSlug: "nine-yard-type",
    skills: ["Packaging", "Typography", "Print production"],
    portfolio: [
      { id: "ny_1", title: "Spice box packaging", summary: "Five-SKU carton system.", tint: ["#243A52", "#3D5F7E"] },
      { id: "ny_2", title: "Book cover series", summary: "Four covers on one grid.", tint: ["#332B45", "#564C74"] },
    ],
    budgetMinInr: 38000,
    budgetMaxInr: 90000,
    turnaroundDays: 20,
  },
  {
    listingSlug: "anvil-and-ink",
    skills: ["Product copy", "Landing pages", "Email"],
    portfolio: [
      { id: "ai_1", title: "Checkout rewrite", summary: "Reduced support questions in a demo audit.", tint: ["#1F2C48", "#3C5480"] },
      { id: "ai_2", title: "Launch email series", summary: "Five emails, one voice guide.", tint: ["#2B3348", "#4B5A7C"] },
    ],
    budgetMinInr: 9000,
    budgetMaxInr: 30000,
    turnaroundDays: 7,
  },
  {
    listingSlug: "frame-theory",
    skills: ["Product photography", "Retouching", "Studio"],
    portfolio: [
      { id: "ft_1", title: "Ceramics catalogue", summary: "40 SKUs on a single light setup.", tint: ["#1C3B45", "#2F6A73"] },
      { id: "ft_2", title: "Apparel lookbook", summary: "Half-day studio session.", tint: ["#3A2C3F", "#5F4A63"] },
    ],
    budgetMinInr: 18000,
    budgetMaxInr: 45000,
    turnaroundDays: 10,
  },
  {
    listingSlug: "loop-motion",
    skills: ["Video editing", "Motion graphics", "Subtitles"],
    portfolio: [
      { id: "lm_1", title: "Product film", summary: "60 second cut with captions.", tint: ["#1A3040", "#315C6E"] },
      { id: "lm_2", title: "Social pack", summary: "Eight vertical cuts from one shoot.", tint: ["#2C2B4A", "#4E4C7A"] },
    ],
    budgetMinInr: 22000,
    budgetMaxInr: 60000,
    turnaroundDays: 12,
  },
  {
    listingSlug: "small-hours-ux",
    skills: ["UX audit", "Usability", "Research"],
    portfolio: [
      { id: "sh_1", title: "Onboarding audit", summary: "14 findings, 6 prioritised.", tint: ["#243A52", "#3D5F7E"] },
      { id: "sh_2", title: "Checkout study", summary: "Five moderated sessions.", tint: ["#1B3358", "#2E5480"] },
    ],
    budgetMinInr: 28000,
    budgetMaxInr: 55000,
    turnaroundDays: 14,
  },
  {
    listingSlug: "rao-frontend-builds",
    skills: ["React", "Next.js", "Accessibility"],
    portfolio: [
      { id: "rf_1", title: "Marketing site build", summary: "Next.js App Router, 12 routes.", tint: ["#2B3348", "#4B5A7C"] },
      { id: "rf_2", title: "Design system pass", summary: "Tokens and 20 components.", tint: ["#1F2C48", "#3C5480"] },
    ],
    budgetMinInr: 60000,
    budgetMaxInr: 180000,
    turnaroundDays: 30,
  },
];

export const FREELANCER_BY_SLUG = new Map(FREELANCERS.map((f) => [f.listingSlug, f]));

/* ------------------------------------------------------------------ */
/* Sample reviews                                                      */
/* ------------------------------------------------------------------ */

const review = (listingSlug: string, authorLabel: string, rating: number, body: string, i: number): Review => ({
  id: `rev_${listingSlug}_${i}`,
  listingSlug,
  authorLabel,
  rating,
  body,
  createdAt: new Date(Date.parse("2026-10-14T10:00:00.000Z") - i * 6 * 86_400_000).toISOString(),
  sample: true,
});

export const REVIEWS: Review[] = [
  review("meridian-cooling", "Sample customer A", 5, "Sample review text. Written for the demo, not a real customer.", 1),
  review("meridian-cooling", "Sample customer B", 4, "Sample review text. Used to show layout and rating distribution.", 2),
  review("meridian-cooling", "Sample customer C", 4, "Sample review text. No real person wrote this.", 3),
  review("third-wave-tiffin", "Sample customer D", 5, "Sample review text for a demo thali listing.", 4),
  review("third-wave-tiffin", "Sample customer E", 4, "Sample review text. Ratings here are synthetic.", 5),
  review("copperline-home-care", "Sample customer F", 4, "Sample review text for a demo cleaning listing.", 6),
  review("paper-kite-studio", "Sample client A", 5, "Sample review text for a demo freelance profile.", 7),
  review("harbour-loom-cotton-shirt", "Sample buyer A", 4, "Sample review text for a demo product.", 8),
];

export function reviewsFor(slug: string): Review[] {
  return REVIEWS.filter((r) => r.listingSlug === slug);
}
