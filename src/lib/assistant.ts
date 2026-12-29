import { filterListings } from "@/lib/search";
import { emptyFilters } from "@/lib/repo/listing-repository";
import type { CategorySlug, Listing, ListingKind } from "@/lib/types";

/**
 * Deterministic mock intent matching for the assistant preview.
 *
 * There is no language model here. Each prompt is matched against a fixed
 * keyword table, and the "answer" is a fixture query plus a templated sentence.
 * The UI labels this as an assistant preview at all times.
 */

interface Intent {
  id: string;
  categorySlug: CategorySlug;
  kind: ListingKind | null;
  keywords: string[];
  intro: string;
}

const INTENTS: Intent[] = [
  {
    id: "cooling",
    categorySlug: "repairs",
    kind: null,
    keywords: ["ac", "air conditioner", "aircon", "cooling", "repair", "fix", "service my"],
    intro: "Repairs is the closest match. These are the demo repair listings.",
  },
  {
    id: "cleaning",
    categorySlug: "home-services",
    kind: null,
    keywords: ["clean", "cleaning", "housekeeping", "maid", "help at home", "deep clean"],
    intro: "Home services covers cleaning and everyday help in the demo data.",
  },
  {
    id: "designer",
    categorySlug: "creative",
    kind: "freelancer",
    keywords: ["designer", "design", "brand", "logo", "identity", "freelancer", "small business"],
    intro: "Freelance and creative profiles that fit a small business brief.",
  },
  {
    id: "developer",
    categorySlug: "creative",
    kind: "freelancer",
    keywords: ["developer", "dev", "website", "frontend", "react", "build"],
    intro: "Freelance profiles with frontend and build skills.",
  },
  {
    id: "food",
    categorySlug: "food",
    kind: null,
    keywords: ["food", "eat", "dinner", "lunch", "restaurant", "thali", "order food", "hungry"],
    intro: "Food and dining listings, all demo kitchens.",
  },
  {
    id: "gift",
    categorySlug: "shopping",
    kind: "product",
    keywords: ["gift", "buy", "shop", "shopping", "present", "product"],
    intro: "Products from demo shops. Prices are samples in INR.",
  },
  {
    id: "tutor",
    categorySlug: "learning",
    kind: null,
    keywords: ["tutor", "tuition", "class", "learn", "maths", "english", "study"],
    intro: "Learning listings with sample tutoring options.",
  },
  {
    id: "salon",
    categorySlug: "beauty",
    kind: null,
    keywords: ["salon", "haircut", "barber", "facial", "grooming", "beauty"],
    intro: "Beauty and grooming listings in the demo set.",
  },
  {
    id: "ride",
    categorySlug: "mobility",
    kind: null,
    keywords: ["cab", "ride", "taxi", "auto", "travel", "mobility", "airport"],
    intro: "Mobility is a conceptual preview in this phase. Here is the option set.",
  },
  {
    id: "event",
    categorySlug: "events",
    kind: null,
    keywords: ["event", "wedding", "party", "planner", "decor", "sound"],
    intro: "Events listings for small gatherings.",
  },
  {
    id: "health",
    categorySlug: "health",
    kind: null,
    keywords: ["physio", "yoga", "health", "pain", "nutrition", "fitness", "wellness"],
    intro: "Health and wellness listings, with no medical claims.",
  },
];

export interface AssistantAnswer {
  matched: boolean;
  intentId: string | null;
  categorySlug: CategorySlug | null;
  intro: string;
  results: Listing[];
  fallbackCategory: CategorySlug;
}

export function matchIntent(query: string): Intent | null {
  const q = query.toLowerCase();
  let best: { intent: Intent; hits: number } | null = null;
  for (const intent of INTENTS) {
    let hits = 0;
    for (const keyword of intent.keywords) {
      if (q.includes(keyword)) hits += keyword.length;
    }
    if (hits > 0 && (!best || hits > best.hits)) best = { intent, hits };
  }
  return best?.intent ?? null;
}

export function answer(query: string, listings: Listing[], cityId: string | null, limit = 3): AssistantAnswer {
  const intent = matchIntent(query);
  if (!intent) {
    return {
      matched: false,
      intentId: null,
      categorySlug: null,
      intro:
        "I could not map that to a demo category. You can run a normal search, or send a sample request and it will appear in the admin demo queue.",
      results: [],
      fallbackCategory: "home-services",
    };
  }
  const results = filterListings(listings, {
    ...emptyFilters(),
    categorySlug: intent.categorySlug,
    kind: intent.kind,
    cityId,
  }).slice(0, limit);
  return {
    matched: results.length > 0,
    intentId: intent.id,
    categorySlug: intent.categorySlug,
    intro: intent.intro,
    results,
    fallbackCategory: intent.categorySlug,
  };
}

export const EXAMPLE_PROMPTS = [
  "Find AC repair in my area",
  "Find a designer for a small business",
  "Dinner near me tonight",
  "Someone to clean a two-bedroom flat",
];
