import type { Category, CategorySlug } from "@/lib/types";

export const CATEGORIES: Category[] = [
  { id: "cat-home", slug: "home-services", name: "Home services", description: "Cleaning, help at home, everyday upkeep.", icon: "House", tint: ["#1B3358", "#2E5480"] },
  { id: "cat-repairs", slug: "repairs", name: "Repairs", description: "Appliances, cooling, plumbing, electricals.", icon: "Wrench", tint: ["#243A52", "#3D5F7E"] },
  { id: "cat-food", slug: "food", name: "Food & dining", description: "Neighbourhood kitchens and menus.", icon: "UtensilsCrossed", tint: ["#2A3550", "#4A5E82"] },
  { id: "cat-shopping", slug: "shopping", name: "Shopping", description: "Local shops and small-batch makers.", icon: "ShoppingBag", tint: ["#1F2C48", "#3C5480"] },
  { id: "cat-creative", slug: "creative", name: "Freelance & creative", description: "Design, writing, development, content.", icon: "PenTool", tint: ["#2C2B4A", "#4E4C7A"] },
  { id: "cat-health", slug: "health", name: "Health & wellness", description: "Fitness, physio, nutrition, salons.", icon: "HeartPulse", tint: ["#1C3B45", "#2F6A73"] },
  { id: "cat-learning", slug: "learning", name: "Learning", description: "Tutoring, test prep, skill classes.", icon: "GraduationCap", tint: ["#2B3348", "#4B5A7C"] },
  { id: "cat-mobility", slug: "mobility", name: "Mobility", description: "Conceptual rides, rentals and transfers.", icon: "CarFront", tint: ["#1A3040", "#315C6E"] },
  { id: "cat-events", slug: "events", name: "Events", description: "Planners, decor, sound and catering.", icon: "CalendarDays", tint: ["#332B45", "#564C74"] },
  { id: "cat-beauty", slug: "beauty", name: "Beauty", description: "Salons, grooming and at-home care.", icon: "Scissors", tint: ["#3A2C3F", "#5F4A63"] },
];

export function categoryBySlug(slug: string | null): Category | null {
  return CATEGORIES.find((c) => c.slug === slug) ?? null;
}

export function categoryName(slug: CategorySlug): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? "Category";
}
