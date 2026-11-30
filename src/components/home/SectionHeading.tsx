import type { ReactNode } from "react";

export function SectionHeading({
  id,
  eyebrow,
  title,
  children,
  className = "",
}: {
  id: string;
  eyebrow: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`max-w-3xl ${className}`}>
      <p className="eyebrow text-pole-ink" data-reveal>
        {eyebrow}
      </p>
      <h2 id={id} className="mt-3 text-display-md" data-reveal>
        {title}
      </h2>
      {children && (
        <div className="mt-4 max-w-prose text-lg text-navy-muted" data-reveal>
          {children}
        </div>
      )}
    </div>
  );
}
