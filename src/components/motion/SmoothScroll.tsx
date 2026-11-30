"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { gsap, prefersReducedMotion, refreshTriggers, ScrollTrigger } from "@/lib/motion";

/**
 * Lenis smooth scroll wired into GSAP's ticker so ScrollTrigger and Lenis share
 * one frame loop. Touch devices keep native scrolling (Lenis default), and
 * reduced-motion users get no smoothing at all.
 */
export function SmoothScroll() {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // Fonts and late images shift layout: re-measure triggers once they settle.
    const onLoad = () => refreshTriggers();
    window.addEventListener("load", onLoad);
    document.fonts?.ready.then(onLoad);

    if (prefersReducedMotion()) {
      return () => window.removeEventListener("load", onLoad);
    }

    const lenis = new Lenis({ lerp: 0.12, anchors: { offset: -64 } });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      window.removeEventListener("load", onLoad);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // New page: jump to top immediately, then re-measure.
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true });
    const id = requestAnimationFrame(() => refreshTriggers());
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}
