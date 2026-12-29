import { CategoryIcon } from "./category-icon";
import { categoryBySlug } from "@/lib/fixtures/categories";
import { marketplacePhoto } from "@/lib/marketplace-photos";
import { cn } from "@/lib/cn";

type Variant = "card" | "thumbnail" | "detail" | "directory";

const SIZES: Record<Variant, string> = {
  thumbnail: "(max-width: 1023px) 116px, (max-width: 1440px) 125px, 155px",
  card: "(max-width: 639px) 86vw, (max-width: 1023px) 46vw, (max-width: 1279px) 30vw, 320px",
  directory: "(max-width: 639px) 45vw, (max-width: 1023px) 45vw, 420px",
  detail: "(max-width: 1023px) 95vw, 800px",
};

export function CategoryPhoto({ slug, listingSlug, eager = false, className = "", variant = "card" }: {
  slug: string; listingSlug?: string; eager?: boolean; className?: string; variant?: Variant;
}) {
  const photo = marketplacePhoto(slug === "food" && !listingSlug ? "dining" : slug, listingSlug);
  const showLabel = variant === "card" || variant === "detail";
  return (
    <div data-photo-key={photo?.key} className={cn("relative w-full aspect-[16/10] overflow-hidden bg-surface-2", variant === "detail" && "aspect-[16/9]", className)}>
      {photo ? (
        <>
          {/* Pre-encoded, locally hosted responsive variants avoid runtime transformation and external image requests. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.small} srcSet={`${photo.small} 320w, ${photo.medium} 480w, ${photo.large} 800w`} sizes={SIZES[variant]} width={800} height={500}
            alt="" loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : variant === "thumbnail" ? "low" : "auto"} decoding="async" className="absolute inset-0 size-full object-cover" />
          {showLabel ? <span className="absolute bottom-1.5 left-1.5 rounded bg-black/80 px-1.5 py-0.5 text-xs font-medium leading-tight text-white">{variant === "detail" ? "Stock photo · illustrative" : "Stock photo"}</span> : null}
        </>
      ) : (
        <div className="grid size-full place-items-center"><CategoryIcon name={categoryBySlug(slug)?.icon ?? ""} className="size-10 text-accent" /></div>
      )}
    </div>
  );
}
