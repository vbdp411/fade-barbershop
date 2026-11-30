"use client";

import { useRef } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/motion";

interface MarqueeProps {
  items: readonly string[];
  /** 1 = right-to-left, -1 = left-to-right. */
  direction?: 1 | -1;
  /** Seconds per loop at rest. */
  duration?: number;
  /** Speed up with scroll velocity. */
  scrollBoost?: boolean;
  className?: string;
  itemClassName?: string;
  separatorClassName?: string;
  label: string;
}

/**
 * Infinite ticker. Two identical copies slide by -50%, so the loop is seamless.
 * Speed = base × hover factor × scroll boost, applied as the tween's timeScale
 * (transform only). Hover slows it down so people can actually read it.
 */
export function Marquee({
  items,
  direction = 1,
  duration = 40,
  scrollBoost = false,
  className = "",
  itemClassName = "",
  separatorClassName = "",
  label,
}: MarqueeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const track = trackRef.current;
      if (!root || !track || prefersReducedMotion()) return;

      const loop = gsap.fromTo(
        track,
        { xPercent: direction === 1 ? 0 : -50 },
        { xPercent: direction === 1 ? -50 : 0, duration, ease: "none", repeat: -1 },
      );

      const speed = { hover: 1, boost: 1 };
      const apply = () => loop.timeScale(speed.hover * speed.boost);

      const onEnter = () => gsap.to(speed, { hover: 0.2, duration: 0.5, ease: "power2.out", onUpdate: apply });
      const onLeave = () => gsap.to(speed, { hover: 1, duration: 0.5, ease: "power2.out", onUpdate: apply });
      root.addEventListener("pointerenter", onEnter);
      root.addEventListener("pointerleave", onLeave);

      if (scrollBoost) {
        ScrollTrigger.create({
          trigger: root,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 5);
            gsap.to(speed, {
              boost,
              duration: 0.2,
              overwrite: true,
              onUpdate: apply,
              onComplete: () => {
                gsap.to(speed, { boost: 1, duration: 1.2, ease: "power2.out", onUpdate: apply });
              },
            });
          },
        });
      }

      return () => {
        root.removeEventListener("pointerenter", onEnter);
        root.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: rootRef },
  );

  // Repeat the list so one copy is always wider than the viewport.
  const run = [...items, ...items];

  return (
    <div ref={rootRef} className={`overflow-hidden ${className}`}>
      <p className="sr-only">{label}: {items.join(", ")}</p>
      <div ref={trackRef} className="will-transform flex w-max" aria-hidden="true">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {run.map((item, i) => (
              <span key={i} className="flex items-center">
                <span className={`whitespace-nowrap ${itemClassName}`}>{item}</span>
                <span className={`px-[0.45em] ${separatorClassName}`}>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
