import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { SERVICES } from "@/content/services";
import { formatDuration, formatPrice } from "@/lib/format";

/**
 * A price list, not a card grid: name, time and price on one line like a
 * printed menu, so people can compare at a glance. Every row is a shortcut
 * straight into booking with that service preselected.
 */
export function ServicesList({ detailed = false }: { detailed?: boolean }) {
  return (
    <Reveal as="ul" className="border-t-rule border-navy">
      {SERVICES.map((s) => (
        <li key={s.id} data-reveal className="border-b-rule border-navy">
          <Link
            href={`/book?service=${s.id}`}
            className="group grid grid-cols-[1fr_auto] items-baseline gap-x-4 gap-y-1 py-5 transition-colors duration-fast hover:bg-navy hover:text-chalk md:grid-cols-[1fr_8rem_6rem_auto] md:px-3"
          >
            <span className="font-display text-display-sm uppercase">{s.name}</span>
            <span className="font-display text-display-sm text-pole md:order-3 md:text-right group-hover:text-chalk">
              {formatPrice(s.priceUsd)}
            </span>
            <span className="text-navy-muted group-hover:text-chalk md:order-2">{formatDuration(s.durationMin)}</span>
            <span
              aria-hidden="true"
              className="hidden translate-x-0 font-bold uppercase tracking-wider transition-transform duration-base ease-snap group-hover:translate-x-1 md:order-4 md:inline"
            >
              Book →
            </span>
            {detailed && (
              <span className="col-span-2 mt-1 max-w-prose text-navy-muted group-hover:text-chalk md:col-span-4">
                {s.blurb}
              </span>
            )}
            <span className="sr-only">: book {s.name}</span>
          </Link>
        </li>
      ))}
    </Reveal>
  );
}
