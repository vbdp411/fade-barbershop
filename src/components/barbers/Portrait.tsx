import type { PortraitId } from "@/content/barbers";

/**
 * Flat poster-style portraits, drawn in SVG (no photos of real people).
 * Thick navy outlines + hard offset shadow, same language as the buttons.
 */

interface Look {
  bg: string;
  shirt: string;
  skin: string;
  hair: string;
}

const LOOKS: Record<PortraitId, Look> = {
  marco: { bg: "var(--c-sky)", shirt: "var(--c-red)", skin: "#C68B5E", hair: "var(--c-navy)" },
  dee: { bg: "var(--c-red)", shirt: "var(--c-navy)", skin: "#6E4128", hair: "var(--c-navy)" },
  sam: { bg: "var(--c-chalk-deep)", shirt: "var(--c-sky)", skin: "#F0C8A5", hair: "#B8522A" },
};

const INK = "var(--c-navy)";
const W = 5;

const HEAD =
  "M120 210 C120 128 158 98 200 98 C242 98 280 128 280 210 C280 284 248 332 200 332 C152 332 120 284 120 210 Z";
const SHOULDERS = "M24 480 C36 396 118 360 200 360 C282 360 364 396 376 480 Z";

export function Portrait({ id, name, className = "" }: { id: PortraitId; name: string; className?: string }) {
  const look = LOOKS[id];
  const clip = `portrait-head-${id}`;
  const stripes = `portrait-stripes-${id}`;

  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label={`Illustrated portrait of ${name}`}>
      <defs>
        <clipPath id={clip}>
          <path d={HEAD} />
        </clipPath>
        <pattern id={stripes} width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
          <rect width="10" height="24" fill={INK} opacity="0.16" />
        </pattern>
      </defs>

      <rect width="400" height="480" fill={look.bg} />
      <rect width="400" height="480" fill={`url(#${stripes})`} />
      <circle cx="200" cy="215" r="150" fill="var(--c-chalk)" opacity={id === "sam" ? 0.7 : 0.25} />

      {/* Offset shadow */}
      <g transform="translate(12 12)" fill={INK}>
        <path d={SHOULDERS} />
        <path d={HEAD} />
      </g>

      {/* Body */}
      <path d={SHOULDERS} fill={look.shirt} stroke={INK} strokeWidth={W} strokeLinejoin="round" />
      <path d="M168 300 L168 368 Q200 386 232 368 L232 300 Z" fill={look.skin} stroke={INK} strokeWidth={W} />
      <path d="M160 364 L200 414 L240 364" fill="none" stroke={INK} strokeWidth={W} strokeLinejoin="round" />

      {/* Ears */}
      <ellipse cx="120" cy="232" rx="16" ry="24" fill={look.skin} stroke={INK} strokeWidth={W} />
      <ellipse cx="280" cy="232" rx="16" ry="24" fill={look.skin} stroke={INK} strokeWidth={W} />
      {id === "sam" && <circle cx="122" cy="262" r="6" fill="var(--c-chalk)" stroke={INK} strokeWidth="3" />}

      {/* Head */}
      <path d={HEAD} fill={look.skin} />
      <g clipPath={`url(#${clip})`}>{HAIR_INSIDE[id](look)}</g>
      <path d={HEAD} fill="none" stroke={INK} strokeWidth={W} />

      {HAIR_OUTSIDE[id](look)}

      {/* Face */}
      <path d="M152 200 L184 196 M216 196 L248 200" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <circle cx="168" cy="224" r="6" fill={INK} />
      <circle cx="232" cy="224" r="6" fill={INK} />
      <path d="M202 230 Q192 262 200 268 Q208 272 214 266" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      {id === "dee" && (
        <g fill="var(--c-sky)" fillOpacity="0.25" stroke={INK} strokeWidth={W}>
          <circle cx="166" cy="224" r="24" />
          <circle cx="234" cy="224" r="24" />
          <path d="M190 222 Q200 214 210 222" fill="none" />
        </g>
      )}
      <path
        d="M178 292 Q200 306 222 292"
        fill="none"
        stroke={id === "sam" ? INK : "var(--c-chalk)"}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}

type Draw = (look: Look) => React.ReactNode;

const HAIR_INSIDE: Record<PortraitId, Draw> = {
  // Skin fade: dark top, sides fading to skin, short boxed beard.
  marco: (l) => (
    <>
      <defs>
        <linearGradient id="marco-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={l.hair} stopOpacity="0.75" />
          <stop offset="1" stopColor={l.hair} stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Fade only on the sides (temples), not across the forehead */}
      <rect x="110" y="160" width="34" height="80" fill="url(#marco-fade)" />
      <rect x="256" y="160" width="34" height="80" fill="url(#marco-fade)" />
      <path
        d="M114 178 C112 112 158 84 204 86 C252 88 290 118 286 178 C270 156 252 150 234 154 C214 140 184 140 166 154 C148 150 130 158 114 178 Z"
        fill={l.hair}
      />
      <path
        d="M118 236 C124 304 160 336 200 336 C240 336 276 304 282 236 C272 276 252 300 234 302 Q200 286 166 302 C148 300 128 276 118 236 Z"
        fill={l.hair}
      />
      <path d="M172 282 Q200 270 228 282 L226 290 Q200 282 174 290 Z" fill={l.hair} />
    </>
  ),
  // Bald with a shine; full beard drawn outside the head clip.
  dee: () => (
    <path d="M150 128 Q176 108 204 108" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="10" strokeLinecap="round" />
  ),
  sam: () => null,
};

const HAIR_OUTSIDE: Record<PortraitId, Draw> = {
  marco: () => null,
  dee: (l) => (
    <>
      <path
        d="M116 214 C114 326 160 380 200 382 C240 380 286 326 284 214 C278 262 260 282 240 284 Q200 270 160 284 C140 282 122 262 116 214 Z"
        fill={l.hair}
        stroke={INK}
        strokeWidth={W}
        strokeLinejoin="round"
      />
      <path d="M166 284 Q200 266 234 284 Q200 278 166 284 Z" fill={l.hair} stroke={INK} strokeWidth="3" />
    </>
  ),
  // Curly top: overlapping circles along the crown.
  sam: (l) => {
    const curls: [number, number, number][] = [
      [128, 176, 26], [140, 140, 28], [168, 112, 30], [204, 100, 32], [240, 112, 30],
      [266, 140, 28], [276, 176, 24], [186, 132, 24], [226, 134, 24], [152, 164, 18], [252, 164, 18],
    ];
    return (
      <g fill={l.hair} stroke={INK} strokeWidth="4">
        {curls.map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} />
        ))}
        <path d="M128 176 Q200 120 276 176 L276 150 Q200 96 128 150 Z" stroke="none" />
      </g>
    );
  },
};
