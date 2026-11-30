import type { Metadata } from "next";
import Link from "next/link";
import { PoleMark } from "@/components/layout/Logo";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | FADE Admin" },
  robots: { index: false, follow: false },
};

/** Admin chrome: a dark bar so it never gets mistaken for the public site. */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="on-dark border-b-rule border-navy bg-jet text-chalk">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link href="/admin" className="inline-flex min-h-tap items-center gap-2" aria-label="FADE Admin, schedule">
            <PoleMark className="h-8 w-3" />
            <span className="font-display text-[1.75rem] leading-none tracking-wide">FADE</span>
            <span className="eyebrow ml-1 border border-sky px-2 py-1 text-sky">Admin</span>
          </Link>
          <Link href="/" className="inline-flex min-h-tap items-center text-sm font-semibold underline-offset-4 hover:underline">
            View site <span aria-hidden="true">&nbsp;↗</span>
          </Link>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
    </>
  );
}
