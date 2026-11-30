import Link from "next/link";
import type { Barber } from "@/content/barbers";
import { Portrait } from "./Portrait";

/**
 * Portrait first; on hover/focus a panel slides up with specialty and years.
 * On touch screens (no hover) that info is simply always shown under the
 * portrait, so nobody has to guess how to reveal it.
 */
export function BarberCard({ barber }: { barber: Barber }) {
  return (
    <article
      data-reveal
      className="group card relative overflow-hidden shadow-poster transition-transform duration-base ease-snap hover:-translate-y-1"
    >
      <div className="relative overflow-hidden">
        <Portrait id={barber.portrait} name={barber.name} className="block h-auto w-full" />
        <div
          className="border-t-rule border-navy bg-chalk p-4 [@media(hover:hover)]:absolute [@media(hover:hover)]:inset-x-0 [@media(hover:hover)]:bottom-0 [@media(hover:hover)]:translate-y-full [@media(hover:hover)]:transition-transform [@media(hover:hover)]:duration-base [@media(hover:hover)]:ease-snap [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-focus-within:translate-y-0"
        >
          <p className="eyebrow text-pole-ink">Specialty</p>
          <p className="mt-1 font-semibold">{barber.specialty}</p>
          <p className="mt-2 text-sm text-navy-muted">{barber.years} years behind the chair</p>
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t-rule border-navy p-4">
        <h3 className="text-display-sm">{barber.name}</h3>
        <Link
          href={`/book?barber=${barber.id}`}
          className="btn btn-ghost shrink-0 px-3 py-2 text-sm after:absolute after:inset-0"
        >
          Book<span className="sr-only"> with {barber.firstName}</span>
        </Link>
      </div>
    </article>
  );
}
