"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

/** Mirrors --ease-snap in globals.css. */
export const EASE = "power4.out";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Desktop-only choreography (pins, horizontal scroll, parallax). */
export const FULL_MOTION = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";
export const SIMPLE_MOTION = "(max-width: 767px) and (prefers-reduced-motion: no-preference)";

/** Recalculate every trigger in page order: call after pins are created or layout shifts. */
export function refreshTriggers() {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger, useGSAP };
