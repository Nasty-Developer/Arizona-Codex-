"use client";

import { useEffect } from "react";
import { useDemo } from "@/lib/store/demo-store";
import { LogoMark } from "./logo";

// CSS starts before hydration and ends even if JavaScript stalls. The site renders underneath.
export function BrandIntro() {
  const { hydrated, introSeen, markIntroSeen } = useDemo();
  useEffect(() => {
    if (!hydrated || introSeen) return;
    function finish() {
      delete document.documentElement.dataset.intro;
      markIntroSeen();
    }
    if (!document.documentElement.dataset.intro) {
      finish();
      return;
    }
    const timer = window.setTimeout(finish, 760);
    window.addEventListener("keydown", finish, { once: true });
    window.addEventListener("pointerdown", finish, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", finish);
      window.removeEventListener("pointerdown", finish);
    };
  }, [introSeen, hydrated, markIntroSeen]);

  return <div className="brand-intro" aria-hidden="true" onAnimationEnd={event => {
    if (event.animationName === "intro-exit") {
      delete document.documentElement.dataset.intro;
      if (hydrated) markIntroSeen();
    }
  }}>
    <LogoMark size={120} />
    <span className="mt-4 pl-2 text-xl font-bold tracking-[0.38em]">ARIZONA</span>
    <span className="mt-3 text-sm text-ink-muted">Tap to skip</span>
  </div>;
}
