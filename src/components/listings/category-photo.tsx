import Image from "next/image";
import { CategoryIcon } from "./category-icon";
import { categoryBySlug } from "@/lib/fixtures/categories";

const IMAGES = new Set(["home-services", "repairs", "food", "shopping", "creative", "health", "learning", "events", "beauty"]);

export function CategoryPhoto({ slug, eager = false, className = "" }: { slug: string; eager?: boolean; className?: string }) {
  return (
    <div className={`relative aspect-[16/10] overflow-hidden bg-surface-2 ${className}`}>
      {IMAGES.has(slug) ? (
        <>
          <Image src={`/category/${slug}.webp`} alt="" fill unoptimized loading={eager ? "eager" : "lazy"} sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px" className="object-cover" />
          <span className="absolute bottom-1.5 left-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-white">Illustrative image</span>
        </>
      ) : (
        <div className="grid size-full place-items-center"><CategoryIcon name={categoryBySlug(slug)?.icon ?? ""} className="size-10 text-accent" /></div>
      )}
    </div>
  );
}
