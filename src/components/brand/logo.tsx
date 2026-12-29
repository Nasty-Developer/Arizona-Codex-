import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/cn";

// The ribbon is cropped from the founder's 512px PNG, preserving its aspect ratio.
export function LogoMark({ size = 58, className }: { size?: number; className?: string }) {
  return <Image src="/brand/ribbon.png" alt="" width={size} height={Math.round(size * 148 / 192)}
    className={cn("brand-ribbon shrink-0 select-none", className)} unoptimized loading="eager" aria-hidden="true" />;
}

export function Logo({ href = "/", size = 58, showWordmark = true, className }: {
  href?: string; size?: number; showWordmark?: boolean; className?: string;
}) {
  return (
    <Link href={href} className={cn("brand-link inline-flex min-h-11 items-center gap-2 rounded-md", className)} aria-label="Arizona home">
      <LogoMark size={size} />
      {showWordmark && <span className="text-lg font-extrabold tracking-[0.12em] text-ink sm:text-xl">ARIZONA</span>}
    </Link>
  );
}
