import type { Config } from "tailwindcss";

/**
 * FADE design system: direction B "Pole Position".
 *
 * A modernist poster built from barber-pole stripes: chalk paper, navy ink,
 * one loud red for actions. Raw HEX values live in globals.css (:root) so
 * GSAP, inline SVG and Tailwind all read the same source of truth.
 *
 * Loaded from globals.css via `@config` (Tailwind v4).
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    // Square corners everywhere: posters don't have rounded corners.
    borderRadius: {
      none: "0",
      DEFAULT: "0",
      full: "9999px", // only for status dots
    },
    extend: {
      colors: {
        chalk: {
          DEFAULT: "var(--c-chalk)", // page background
          deep: "var(--c-chalk-deep)", // cards / quiet surfaces
        },
        navy: {
          DEFAULT: "var(--c-navy)", // text, lines, ink
          muted: "var(--c-navy-muted)", // secondary text (AA on chalk)
        },
        pole: {
          DEFAULT: "var(--c-red)", // CTAs, large type only
          ink: "var(--c-red-ink)", // red for small text (AA on chalk)
        },
        sky: "var(--c-sky)", // selection, highlights, focus on dark
        jet: "var(--c-jet)", // footer, dark sections
      },
      fontFamily: {
        display: ["var(--font-anton)", "Impact", "Arial Narrow", "sans-serif"],
        sans: ["var(--font-archivo)", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Fluid poster scale: 375px phones → wide desktops.
        "display-xl": ["clamp(4.5rem, 21vw, 15rem)", { lineHeight: "0.86", letterSpacing: "-0.01em" }],
        "display-lg": ["clamp(3.25rem, 13vw, 9rem)", { lineHeight: "0.9", letterSpacing: "-0.005em" }],
        "display-md": ["clamp(2.5rem, 8vw, 5.5rem)", { lineHeight: "0.92" }],
        "display-sm": ["clamp(1.75rem, 5vw, 3rem)", { lineHeight: "0.95" }],
        eyebrow: ["0.8125rem", { lineHeight: "1", letterSpacing: "0.14em" }],
      },
      spacing: {
        tap: "2.75rem", // 44px minimum touch target
        gutter: "clamp(1.25rem, 4vw, 3rem)",
        section: "clamp(5rem, 14vw, 11rem)",
      },
      maxWidth: {
        page: "90rem",
        prose: "38rem",
      },
      borderWidth: {
        rule: "2px",
      },
      boxShadow: {
        // Hard offset "print misregistration" shadow instead of soft blur.
        poster: "6px 6px 0 0 var(--c-navy)",
        "poster-sm": "3px 3px 0 0 var(--c-navy)",
        "poster-red": "6px 6px 0 0 var(--c-red)",
      },
      transitionTimingFunction: {
        snap: "var(--ease-snap)",
        "in-out-snap": "var(--ease-in-out-snap)",
      },
      transitionDuration: {
        fast: "var(--dur-fast)",
        base: "var(--dur-base)",
        slow: "var(--dur-slow)",
      },
      zIndex: {
        header: "40",
        overlay: "50",
      },
    },
  },
};

export default config;
