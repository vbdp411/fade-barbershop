import Link from "next/link";
import { SHOP } from "@/content/shop";
import { HeroArt } from "./HeroArt";

const LINES = ["Sharp cuts.", "Clean fades.", "Zero wait."];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden border-b-rule border-navy">
      <div className="container-page grid items-center gap-6 pb-10 pt-10 md:min-h-[calc(100svh-4rem)] md:grid-cols-[1.25fr_1fr] md:py-16">
        <div>
          <p className="eyebrow fade-up text-pole-ink">Brooklyn barbershop · {SHOP.hoursLabel}</p>
          <h1 id="hero-title" className="mt-5 text-display-lg">
            {LINES.map((line, i) => (
              <span key={line} className="line-mask">
                <span style={{ "--line": i } as React.CSSProperties} className={i === 1 ? "text-pole" : undefined}>
                  {line}
                </span>
              </span>
            ))}
          </h1>
          <p className="fade-up mt-6 max-w-prose text-lg" style={{ "--delay": "380ms" } as React.CSSProperties}>
            Pick a barber, pick a time, show up. Booking takes under a minute, and your chair is
            ready when you walk in.
          </p>
          <div className="fade-up mt-8 flex flex-wrap gap-4" style={{ "--delay": "480ms" } as React.CSSProperties}>
            <Link href="/book" className="btn btn-primary text-lg">
              Book now
            </Link>
            <Link href="/services" className="btn btn-ghost">
              See prices
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[22rem] md:max-w-[30rem]">
          <HeroArt className="h-auto w-full" />
        </div>
      </div>
    </section>
  );
}
