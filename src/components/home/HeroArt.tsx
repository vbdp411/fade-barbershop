"use client";

import { useRef } from "react";
import { FULL_MOTION, gsap, SIMPLE_MOTION, useGSAP } from "@/lib/motion";

const PERIOD = 80; // stripe repeat, px in SVG units; the CSS loop shifts by exactly this

/**
 * Hero illustration: a barber pole in front of a razor and a sky-blue "sun".
 * Three depth layers move at different speeds on scroll (parallax).
 * The stripes spin with a CSS transform loop; the badge rotates slowly.
 */
export function HeroArt({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const parallax = (strength: number) => {
        const svg = ref.current;
        if (!svg) return;
        svg.querySelectorAll<SVGGElement>("[data-depth]").forEach((layer) => {
          const depth = Number(layer.dataset.depth);
          gsap.to(layer, {
            y: -depth * strength,
            ease: "none",
            scrollTrigger: { trigger: svg, start: "top top+=64", end: "bottom top", scrub: true },
          });
        });
      };
      mm.add(FULL_MOTION, () => parallax(220));
      mm.add(SIMPLE_MOTION, () => parallax(90));
      return () => mm.revert();
    },
    { scope: ref },
  );

  const stripes = Array.from({ length: 8 }, (_, k) => 40 + k * PERIOD);

  return (
    <svg
      ref={ref}
      viewBox="0 0 480 640"
      className={`overflow-visible ${className}`}
      role="img"
      aria-label="Illustration of a spinning barber pole in front of a straight razor"
    >
      <defs>
        <clipPath id="hero-glass">
          <rect x="172" y="110" width="116" height="400" />
        </clipPath>
        <path id="hero-badge-path" d="M 0,0 m -42,0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0" />
      </defs>

      {/* Back layer: sun + misregistered outline */}
      <g data-depth="0.25">
        <circle cx="300" cy="250" r="190" fill="var(--c-sky)" />
        <circle cx="314" cy="264" r="190" fill="none" stroke="var(--c-navy)" strokeWidth="3" />
      </g>

      {/* Middle layer: straight razor */}
      <g data-depth="0.6">
        <g transform="rotate(-28 290 500)">
          <rect x="40" y="478" width="270" height="46" fill="var(--c-red)" stroke="var(--c-navy)" strokeWidth="5" />
          <circle cx="72" cy="501" r="6" fill="var(--c-chalk)" stroke="var(--c-navy)" strokeWidth="3" />
          <circle cx="282" cy="501" r="6" fill="var(--c-chalk)" stroke="var(--c-navy)" strokeWidth="3" />
          <path
            d="M296 480 L452 466 Q470 466 470 482 L468 506 Q400 528 296 522 Z"
            fill="var(--c-chalk)"
            stroke="var(--c-navy)"
            strokeWidth="5"
            strokeLinejoin="round"
          />
          <path d="M310 512 Q390 516 456 500" fill="none" stroke="var(--c-navy)" strokeWidth="2.5" />
        </g>
      </g>

      {/* Front layer: the pole */}
      <g data-depth="1">
        <circle cx="230" cy="52" r="22" fill="var(--c-red)" stroke="var(--c-navy)" strokeWidth="5" />
        <rect x="162" y="72" width="136" height="28" fill="var(--c-navy)" />
        <rect x="150" y="96" width="160" height="14" fill="var(--c-navy)" />

        <rect x="172" y="110" width="116" height="400" fill="var(--c-chalk)" />
        <g clipPath="url(#hero-glass)">
          <g className="pole-stripes">
            {stripes.map((y) => (
              <g key={y}>
                <polygon points={`172,${y + 46} 288,${y} 288,${y + 26} 172,${y + 72}`} fill="var(--c-red)" />
                <polygon points={`172,${y + 86} 288,${y + 40} 288,${y + 66} 172,${y + 112}`} fill="var(--c-navy)" />
              </g>
            ))}
          </g>
          <rect x="186" y="110" width="12" height="400" fill="#fff" opacity="0.55" />
          <rect x="262" y="110" width="26" height="400" fill="var(--c-navy)" opacity="0.14" />
        </g>
        <rect x="172" y="110" width="116" height="400" fill="none" stroke="var(--c-navy)" strokeWidth="5" />

        <rect x="150" y="510" width="160" height="14" fill="var(--c-navy)" />
        <rect x="162" y="524" width="136" height="38" fill="var(--c-navy)" />
        <rect x="138" y="562" width="184" height="18" fill="var(--c-red)" stroke="var(--c-navy)" strokeWidth="5" />

        {/* Rotating badge */}
        <g transform="translate(96 200)">
          <circle r="62" fill="var(--c-red)" stroke="var(--c-navy)" strokeWidth="5" />
          <g className="badge-spin">
            <text
              fill="var(--c-chalk)"
              style={{ fontFamily: "var(--font-anton)", fontSize: 15, letterSpacing: 3 }}
            >
              <textPath href="#hero-badge-path">BOOK ONLINE ✦ NO WAIT ✦</textPath>
            </text>
          </g>
          <text
            textAnchor="middle"
            y="9"
            fill="var(--c-chalk)"
            style={{ fontFamily: "var(--font-anton)", fontSize: 26 }}
          >
            ✦
          </text>
        </g>
      </g>
    </svg>
  );
}
