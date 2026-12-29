import {
  CalendarDays,
  CarFront,
  GraduationCap,
  HeartPulse,
  House,
  PenTool,
  Scissors,
  ShoppingBag,
  Tag,
  UtensilsCrossed,
  Wrench,
} from "lucide-react";

const ICONS = {
  House,
  Wrench,
  UtensilsCrossed,
  ShoppingBag,
  PenTool,
  HeartPulse,
  GraduationCap,
  CarFront,
  CalendarDays,
  Scissors,
} as const;

export function CategoryIcon({ name, className }: { name: string; className?: string }) {
  const Icon = ICONS[name as keyof typeof ICONS] ?? Tag;
  return <Icon className={className} aria-hidden="true" />;
}
