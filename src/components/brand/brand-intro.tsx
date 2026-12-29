"use client";

import { useEffect, useState } from "react";
import { useDemo } from "@/lib/store/demo-store";
import { LogoMark } from "./logo";

/**
 * First-visit brand intro: the ribbon mark resolves into the wordmark, then the
 * page is revealed. Runs once per browser session, skippable, and collapses to
 * nothing when the visitor prefers reduced motion.
 */
export function BrandIntro() {
  const { introSeen, markIntroSeen, hydrated } = useDemo();
  const [visible, setVisible] = useState(false);
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    if (!hydrated || introSeen) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      markIntroSeen();
      return;
    }
    setVisible(true);
    const raf = window.requestAnimationFrame(() => setResolved(true));
    const timer = window.setTimeout(() => {
      setVisible(false);
      markIntroSeen();
    }, 820);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [hydrated, introSeen, markIntroSeen]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-6 bg-canvas transition-opacity duration-300"
      style={{ opacity: resolved ? 1 : 0.9 }}
      role="presentation"
    >
      <div
        className="transition-all duration-700 ease-out"
        style={{ transform: resolved ? "translateY(0) scale(1)" : "translateY(8px) scale(0.94)", opacity: resolved ? 1 : 0 }}
      >
        <LogoMark size={84} />
      </div>
      <div
        className="overflow-hidden transition-all duration-500"
        style={{ maxWidth: resolved ? 320 : 0, opacity: resolved ? 1 : 0 }}
      >
        <p className="whitespace-nowrap text-center text-sm font-semibold tracking-[0.42em] text-ink">ARIZONA</p>
      </div>
      <button
        type="button"
        onClick={() => {
          setVisible(false);
          markIntroSeen();
        }}
        className="absolute bottom-8 rounded-full border border-line px-4 py-2 text-xs font-medium text-ink-muted transition-colors hover:text-ink"
      >
        Skip intro
      </button>
    </div>
  );
}
