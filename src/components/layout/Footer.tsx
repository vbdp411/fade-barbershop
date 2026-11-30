import Link from "next/link";
import { SHOP } from "@/content/shop";
import { formatPhone } from "@/lib/format";
import { NAV } from "./Header";

export function Footer() {
  return (
    <footer className="on-dark bg-jet text-chalk">
      <div className="bg-pole-stripes h-3" aria-hidden="true" />
      <div className="container-page grid gap-10 py-16 md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <p className="font-display text-display-lg leading-none text-outline" aria-hidden="true">
            FADE
          </p>
          <p className="mt-4 max-w-prose text-chalk/80">Sharp cuts, honest advice, no waiting around.</p>
        </div>
        <div>
          <h2 className="eyebrow text-sky">Visit</h2>
          <address className="mt-3 not-italic leading-relaxed">
            {SHOP.street}
            <br />
            {SHOP.city}
            <br />
            <a href={`tel:+1${SHOP.phoneDigits}`} className="inline-flex min-h-tap items-center underline underline-offset-4">
              {formatPhone(SHOP.phoneDigits)}
            </a>
          </address>
          <p className="mt-2">{SHOP.hoursLabel}</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="eyebrow text-sky">Explore</h2>
          <ul className="mt-3">
            {[...NAV, { href: "/book", label: "Book now" }].map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-flex min-h-tap items-center hover:underline">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-chalk/20">
        <p className="container-page py-6 text-sm text-chalk/80">{SHOP.disclaimer}</p>
      </div>
    </footer>
  );
}
