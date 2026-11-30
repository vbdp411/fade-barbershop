"use client";

import { useRef, type ReactNode } from "react";
import { EASE, gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger between [data-reveal] children. */
  stagger?: number;
  y?: number;
  as?: "div" | "section" | "ul" | "ol";
  id?: string;
  "aria-labelledby"?: string;
}

/**
 * Scroll reveal that can't strand content:
 * - Server HTML is fully visible. Nothing is hidden by CSS.
 * - Items are hidden by GSAP only at the moment their animation is set up.
 * - Items already on screen when the script runs are left alone (no flash).
 * - Reduced motion: no-op.
 */
export function Reveal({ children, className, stagger = 0.08, y = 40, as: Tag = "div", ...rest }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;

      const marked = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]"));
      const items = (marked.length ? marked : [root]).filter(
        (el) => el.getBoundingClientRect().top > window.innerHeight * 0.92,
      );
      if (items.length === 0) return;

      gsap.from(items, {
        y,
        opacity: 0,
        duration: 0.8,
        ease: EASE,
        stagger,
        scrollTrigger: { trigger: items[0], start: "top 88%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Tag ref={ref as any} className={className} {...rest}>
      {children}
    </Tag>
  );
}
