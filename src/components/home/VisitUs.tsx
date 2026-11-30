import { Reveal } from "@/components/motion/Reveal";
import { SHOP } from "@/content/shop";
import { formatPhone } from "@/lib/format";
import { SectionHeading } from "./SectionHeading";

const HOURS = [
  { days: "Every day", time: "10 AM – 9 PM" },
  { days: "Last booking", time: "8:30 PM" },
];

export function VisitUs() {
  return (
    <section id="visit" aria-labelledby="visit-title" className="py-section">
      <Reveal className="container-page grid gap-12 md:grid-cols-2">
        <SectionHeading id="visit-title" eyebrow="Find us" title="Pull up a chair">
          <p>Two blocks from the L train. Coffee&apos;s on us while you wait (you won&apos;t wait long).</p>
        </SectionHeading>

        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          <div data-reveal className="card p-6 shadow-poster">
            <h3 className="eyebrow text-pole-ink">Address</h3>
            <address className="mt-3 text-xl not-italic leading-snug">
              {SHOP.street}
              <br />
              {SHOP.city}
            </address>
            <a
              href={`tel:+1${SHOP.phoneDigits}`}
              className="mt-3 inline-flex min-h-tap items-center font-semibold underline underline-offset-4"
            >
              {formatPhone(SHOP.phoneDigits)}
            </a>
          </div>
          <div data-reveal className="card p-6 shadow-poster">
            <h3 className="eyebrow text-pole-ink">Hours</h3>
            <dl className="mt-3 space-y-2">
              {HOURS.map((h) => (
                <div key={h.days} className="flex justify-between gap-4 border-b border-navy/20 pb-2 last:border-0">
                  <dt>{h.days}</dt>
                  <dd className="font-semibold">{h.time}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-navy-muted">{SHOP.timezoneNote}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
