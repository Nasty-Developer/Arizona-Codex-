import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Brand lockups built from the founder-supplied Infinite A asset.
 *
 * The source file is a transparent PNG, so it is used as a raster at 2x. No
 * vector trace or redraw is performed here.
 */
export function LogoMark({ size = 36, className }: { size?: number; className?: string }) {
  return (
    <Image
      src="/brand/infinite-a.png"
      alt=""
      width={size}
      height={size}
      className={cn("shrink-0 select-none", className)}
      priority={size >= 32}
      aria-hidden="true"
    />
  );
}

export function Logo({
  href = "/",
  size = 34,
  showWordmark = true,
  className,
}: {
  href?: string;
  size?: number;
  showWordmark?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5 rounded-md", className)}
      aria-label={showWordmark ? undefined : "Arizona home"}
    >
      <LogoMark size={size} />
      {showWordmark ? (
        <span className="flex flex-col leading-none">
          <span className="text-[15px] font-semibold tracking-[0.26em] text-ink">ARIZONA</span>
          <span className="mt-1 text-[10px] tracking-[0.12em] text-ink-muted">ONE PLACE</span>
        </span>
      ) : null}
    </Link>
  );
}
