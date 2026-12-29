const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatInr(value: number): string {
  return inr.format(value);
}

export function formatPriceRange(min: number | null, max: number | null): string {
  if (min === null && max === null) return "Quote on request";
  if (min !== null && max !== null && max !== min) return `${formatInr(min)} – ${formatInr(max)}`;
  return formatInr((min ?? max) as number);
}

export const PRICE_UNIT_LABEL: Record<string, string> = {
  item: "per item",
  visit: "per visit",
  hour: "per hour",
  project: "per project",
  person: "per person",
  plate: "per plate",
};

export function formatPriceWithUnit(price: number | null, unit: string | null): string {
  if (price === null) return "Quote on request";
  const suffix = unit ? PRICE_UNIT_LABEL[unit] : "";
  return suffix ? `${formatInr(price)} ${suffix}` : formatInr(price);
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Unknown date";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(d);
}

export function relativeDays(iso: string, now: number = Date.now()): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "Unknown";
  const days = Math.round((now - then) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.round(days / 30);
  return months === 1 ? "1 month ago" : `${months} months ago`;
}
