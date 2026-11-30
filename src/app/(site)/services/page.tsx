import type { Metadata } from "next";
import Link from "next/link";
import { ServicesList } from "@/components/home/ServicesList";
import { BARBERS } from "@/content/barbers";
import { SERVICES } from "@/content/services";

export const metadata: Metadata = {
  title: "Services & Prices",
  description: "Haircuts from $45, beard trims, hot towel shaves, kids cuts and gray blending. See every price and how long it takes.",
  openGraph: { title: "Services & Prices | FADE Barbershop" },
};

export default function ServicesPage() {
  return (
    <>
      <section className="border-b-rule border-navy">
        <div className="container-page py-16 md:py-24">
          <p className="eyebrow fade-up text-pole-ink">The menu</p>
          <h1 className="mt-4 text-display-lg">
            <span className="line-mask">
              <span>Services</span>
            </span>
            <span className="line-mask">
              <span style={{ "--line": 1 } as React.CSSProperties} className="text-pole">
                & prices
              </span>
            </span>
          </h1>
          <p className="fade-up mt-6 max-w-prose text-lg" style={{ "--delay": "300ms" } as React.CSSProperties}>
            No surprise add-ons at the register. What you see here is what you pay. Tap any service to book it.
          </p>
        </div>
      </section>

      <section aria-label="All services" className="container-page py-section">
        <ServicesList detailed />

        <h2 className="mt-section text-display-sm">Who does what</h2>
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[34rem] border-collapse text-left">
            <caption className="sr-only">Which barber offers each service</caption>
            <thead>
              <tr className="border-b-rule border-navy">
                <th scope="col" className="py-3 pr-4 font-semibold uppercase tracking-wider">Service</th>
                {BARBERS.map((b) => (
                  <th key={b.id} scope="col" className="px-3 py-3 text-center font-semibold uppercase tracking-wider">
                    {b.firstName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SERVICES.map((s) => (
                <tr key={s.id} className="border-b border-navy/20">
                  <th scope="row" className="py-3 pr-4 font-normal">{s.name}</th>
                  {BARBERS.map((b) => {
                    const yes = b.serviceIds.includes(s.id);
                    return (
                      <td key={b.id} className="px-3 py-3 text-center">
                        <span aria-hidden="true" className={yes ? "font-bold text-pole-ink" : "text-navy-muted"}>
                          {yes ? "✦" : "–"}
                        </span>
                        <span className="sr-only">{yes ? "Yes" : "No"}</span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-section">
          <Link href="/book" className="btn btn-primary text-lg">
            Book now
          </Link>
        </div>
      </section>
    </>
  );
}
