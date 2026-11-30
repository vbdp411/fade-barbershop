import Link from "next/link";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

export const NAV = [
  { href: "/services", label: "Services" },
  { href: "/barbers", label: "Barbers" },
  { href: "/#visit", label: "Visit" },
] as const;

/**
 * Sticky, slim header: the logo goes home, and "Book now" is always one tap
 * away on every page and screen size. That button is the whole point of the site.
 */
export function Header() {
  return (
    <header className="sticky top-0 z-header border-b-rule border-navy bg-chalk/95 backdrop-blur-sm">
      <a href="#main" className="sr-only-focusable btn btn-ghost absolute left-2 top-2 bg-chalk">
        Skip to content
      </a>
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex min-h-tap items-center font-semibold uppercase tracking-wider underline-offset-8 hover:underline"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/book" className="btn btn-primary px-4 py-2 text-sm shadow-poster-sm sm:px-6">
            Book now
          </Link>
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  );
}
