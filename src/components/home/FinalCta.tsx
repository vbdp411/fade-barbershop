import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";

export function FinalCta() {
  return (
    <section aria-labelledby="cta-title" className="on-dark relative overflow-hidden border-t-rule border-navy bg-navy text-chalk">
      <div className="bg-pole-stripes absolute inset-y-0 right-0 hidden w-24 border-l-rule border-navy md:block" aria-hidden="true" />
      <Reveal className="container-page py-section">
        <p className="eyebrow text-sky" data-reveal>
          Takes under a minute
        </p>
        <h2 id="cta-title" className="mt-4 text-display-lg" data-reveal>
          Your chair&apos;s
          <br />
          <span className="text-pole">waiting.</span>
        </h2>
        <div className="mt-10" data-reveal>
          <Link href="/book" className="btn btn-primary border-chalk text-lg shadow-[6px_6px_0_0_var(--c-chalk)]">
            Book now
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
