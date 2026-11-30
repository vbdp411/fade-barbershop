import Link from "next/link";

/** Wordmark + a mini barber pole. The pole is the brand's one recurring shape. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex min-h-tap items-center gap-2 ${className}`} aria-label="FADE, home">
      <PoleMark className="h-8 w-3" />
      <span className="font-display text-[1.75rem] leading-none tracking-wide">FADE</span>
    </Link>
  );
}

export function PoleMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 32" className={className} aria-hidden="true">
      <defs>
        <clipPath id="pole-mark-clip">
          <rect x="1" y="3" width="10" height="26" />
        </clipPath>
      </defs>
      <rect x="0" y="0" width="12" height="3" fill="var(--c-navy)" />
      <rect x="0" y="29" width="12" height="3" fill="var(--c-navy)" />
      <g clipPath="url(#pole-mark-clip)">
        <rect x="1" y="3" width="10" height="26" fill="var(--c-chalk)" />
        {[-2, 6, 14, 22, 30].map((y, i) => (
          <polygon
            key={y}
            points={`1,${y + 6} 11,${y} 11,${y + 3} 1,${y + 9}`}
            fill={i % 2 ? "var(--c-navy)" : "var(--c-red)"}
          />
        ))}
      </g>
      <rect x="1" y="3" width="10" height="26" fill="none" stroke="var(--c-navy)" strokeWidth="1.5" />
    </svg>
  );
}
