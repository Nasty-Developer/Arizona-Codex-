import { cn } from "@/lib/cn";
import type { Schematic } from "@/lib/types";

/**
 * Schematic tiles stand in for photography.
 *
 * Phase 1 has no licensed imagery, so every listing gets a deterministic
 * gradient plate with a short glyph instead of a stock photo that would imply
 * a real business.
 */
export function SchematicTile({
  schematic,
  className,
  label,
  ratio = "4/3",
}: {
  schematic: Schematic;
  className?: string;
  label?: string;
  ratio?: "4/3" | "16/9" | "1/1" | "3/2";
}) {
  const aspect = ratio === "16/9" ? "aspect-[16/9]" : ratio === "1/1" ? "aspect-square" : ratio === "3/2" ? "aspect-[3/2]" : "aspect-[4/3]";
  return (
    <div
      className={cn("relative w-full overflow-hidden rounded-lg", aspect, className)}
      style={{ backgroundImage: `linear-gradient(135deg, ${schematic.tint[0]} 0%, ${schematic.tint[1]} 100%)` }}
      role="img"
      aria-label={label ? `Schematic tile for ${label}` : "Schematic placeholder tile"}
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle_at_25%_15%,rgba(255,255,255,.22),transparent_55%)]" />
      <span
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center text-2xl font-semibold tracking-[0.18em] text-white/85 sm:text-3xl"
      >
        {schematic.glyph}
      </span>
    </div>
  );
}
