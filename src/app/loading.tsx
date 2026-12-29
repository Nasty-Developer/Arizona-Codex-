import { LogoMark } from "@/components/brand/logo";

export default function Loading() {
  return <div className="container-page grid min-h-[calc(100svh-4rem)] place-content-center justify-items-center gap-4" role="status">
    <LogoMark size={96} />
    <span className="pl-2 text-lg font-bold tracking-[0.32em]">ARIZONA</span>
    <span className="text-sm text-ink-muted motion-safe:animate-pulse">Loading…</span>
  </div>;
}
