import Link from "next/link";
import { BarberCard } from "@/components/barbers/BarberCard";
import { FinalCta } from "@/components/home/FinalCta";
import { Hero } from "@/components/home/Hero";
import { HowItGoes } from "@/components/home/HowItGoes";
import { SectionHeading } from "@/components/home/SectionHeading";
import { ServicesList } from "@/components/home/ServicesList";
import { VisitUs } from "@/components/home/VisitUs";
import { Marquee } from "@/components/motion/Marquee";
import { Reveal } from "@/components/motion/Reveal";
import { BARBERS } from "@/content/barbers";
import { MARQUEE_SERVICES, MARQUEE_TAGLINES } from "@/content/shop";

export default function Home() {
  return (
    <>
      <Hero />

      <Marquee
        label="What we do"
        items={MARQUEE_SERVICES}
        duration={38}
        className="border-b-rule border-navy bg-navy py-4 text-chalk"
        itemClassName="font-display text-display-md uppercase"
        separatorClassName="font-display text-display-sm text-pole"
      />

      <section aria-labelledby="services-title" className="py-section">
        <div className="container-page">
          <Reveal className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading id="services-title" eyebrow="The menu" title="Services & prices">
              <p>Every price includes a consultation and a hot towel. Tap a service to book it.</p>
            </SectionHeading>
            <Link href="/services" className="btn btn-ghost" data-reveal>
              Full menu
            </Link>
          </Reveal>
          <div className="mt-12">
            <ServicesList />
          </div>
        </div>
      </section>

      <div className="overflow-hidden py-8">
        <div className="-rotate-2 scale-105 border-y-rule border-navy bg-pole">
          <Marquee
          label="Why FADE"
          items={MARQUEE_TAGLINES}
          direction={-1}
          duration={30}
          scrollBoost
          className="py-3 text-white"
          itemClassName="font-display text-display-sm uppercase"
          separatorClassName="font-display text-display-sm text-navy"
          />
        </div>
      </div>

      <section aria-labelledby="barbers-title" className="py-section">
        <div className="container-page">
          <Reveal>
            <SectionHeading id="barbers-title" eyebrow="The crew" title="Meet your barbers">
              <p>Three chairs, three very different pairs of hands. Hover a card to see what each one does best.</p>
            </SectionHeading>
          </Reveal>
          <Reveal className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3" stagger={0.12}>
            {BARBERS.map((b) => (
              <BarberCard key={b.id} barber={b} />
            ))}
          </Reveal>
        </div>
      </section>

      <HowItGoes />
      <VisitUs />
      <FinalCta />
    </>
  );
}
