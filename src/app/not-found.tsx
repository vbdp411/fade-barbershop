import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/** Rendered in the root layout (outside the (site) group), so it brings its own chrome. */
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <NotFoundBody />
      </main>
      <Footer />
    </>
  );
}

function NotFoundBody() {
  return (
    <section className="relative overflow-hidden">
      <div className="container-page grid min-h-[70svh] items-center gap-10 py-16 md:grid-cols-[1fr_auto]">
        <div>
          <p className="eyebrow text-pole-ink">Error 404</p>
          <h1 className="mt-4 text-display-xl">
            <span className="line-mask">
              <span>Missed</span>
            </span>
            <span className="line-mask">
              <span style={{ "--line": 1 } as React.CSSProperties} className="text-pole">
                a spot.
              </span>
            </span>
          </h1>
          <p className="fade-up mt-6 max-w-prose text-lg" style={{ "--delay": "300ms" } as React.CSSProperties}>
            This page doesn&apos;t exist. Happens to the best of us. Let&apos;s get you back in the chair.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/" className="btn btn-primary">
              Back home
            </Link>
            <Link href="/book" className="btn btn-ghost">
              Book a cut
            </Link>
          </div>
        </div>
        <div className="bg-pole-stripes hidden h-[60svh] w-28 border-rule border-navy shadow-poster md:block" aria-hidden="true" />
      </div>
    </section>
  );
}
