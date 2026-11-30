import type { Metadata } from "next";
import Link from "next/link";
import { Portrait } from "@/components/barbers/Portrait";
import { Reveal } from "@/components/motion/Reveal";
import { BARBERS } from "@/content/barbers";
import { getService } from "@/content/services";
import { formatClock } from "@/lib/format";
import type { Weekday } from "@/lib/time";

export const metadata: Metadata = {
  title: "Barbers",
  description: "Meet Marco, Dee and Sam: fades, beards and scissor work. See who's in when and book your favorite.",
  openGraph: { title: "Barbers | FADE Barbershop" },
};

const DAYS: { d: Weekday; label: string }[] = [
  { d: 1, label: "Mon" },
  { d: 2, label: "Tue" },
  { d: 3, label: "Wed" },
  { d: 4, label: "Thu" },
  { d: 5, label: "Fri" },
  { d: 6, label: "Sat" },
  { d: 0, label: "Sun" },
];

export default function BarbersPage() {
  return (
    <>
      <section className="border-b-rule border-navy">
        <div className="container-page py-16 md:py-24">
          <p className="eyebrow fade-up text-pole-ink">The crew</p>
          <h1 className="mt-4 text-display-lg">
            <span className="line-mask">
              <span>Pick your</span>
            </span>
            <span className="line-mask">
              <span style={{ "--line": 1 } as React.CSSProperties} className="text-pole">
                barber
              </span>
            </span>
          </h1>
          <p className="fade-up mt-6 max-w-prose text-lg" style={{ "--delay": "300ms" } as React.CSSProperties}>
            Everyone here can give you a great haircut. Here&apos;s who to see for the rest, and when they&apos;re in.
          </p>
        </div>
      </section>

      <div className="container-page space-y-section py-section">
        {BARBERS.map((b, i) => (
          <Reveal
            as="section"
            key={b.id}
            id={b.id}
            aria-labelledby={`${b.id}-name`}
            className="grid items-start gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14"
          >
            <div data-reveal className={`card shadow-poster ${i % 2 ? "md:order-2" : ""}`}>
              <Portrait id={b.portrait} name={b.name} className="block h-auto w-full" />
            </div>
            <div>
              <p className="eyebrow text-pole-ink" data-reveal>
                {b.specialty} · {b.years} years
              </p>
              <h2 id={`${b.id}-name`} className="mt-3 text-display-md" data-reveal>
                {b.name}
              </h2>
              <p className="mt-4 max-w-prose text-lg" data-reveal>
                {b.bio}
              </p>

              <div className="mt-8 grid gap-8 sm:grid-cols-2" data-reveal>
                <div>
                  <h3 className="eyebrow">Schedule</h3>
                  <ul className="mt-3 space-y-1">
                    {DAYS.map(({ d, label }) => {
                      const shift = b.hours[d];
                      return (
                        <li key={d} className="flex justify-between gap-3 border-b border-navy/15 py-1">
                          <span>{label}</span>
                          <span className={shift ? "font-semibold" : "text-navy-muted"}>
                            {shift ? `${formatClock(shift.startMin)} – ${formatClock(shift.endMin)}` : "Off"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <div>
                  <h3 className="eyebrow">Services</h3>
                  <ul className="mt-3 space-y-1">
                    {b.serviceIds.map((id) => (
                      <li key={id} className="border-b border-navy/15 py-1">
                        {getService(id)?.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-8" data-reveal>
                <Link href={`/book?barber=${b.id}`} className="btn btn-primary">
                  Book with {b.firstName}
                </Link>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </>
  );
}
