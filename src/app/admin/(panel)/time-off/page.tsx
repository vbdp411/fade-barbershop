import type { Metadata } from "next";
import { Suspense } from "react";
import { TimeOffForm } from "@/components/admin/TimeOffForm";
import { TimeOffList } from "@/components/admin/TimeOffList";
import { BARBERS } from "@/content/barbers";
import { requireAdmin } from "@/lib/admin/auth";
import { loadTimeOffPage } from "@/lib/admin/schedule";

export const metadata: Metadata = { title: "Time off" };

export default function TimeOffPage() {
  return (
    <div className="container-page py-8 md:py-10">
      <p className="eyebrow text-pole-ink">Availability</p>
      <h1 className="mt-2 text-display-sm">Time off</h1>
      <p className="mt-3 max-w-prose text-navy-muted">
        Block a few hours or a whole day for a barber. Online booking stops offering those times right away.
      </p>
      <Suspense fallback={<div role="status" aria-label="Loading time off" className="mt-8 h-96 animate-pulse bg-chalk-deep" />}>
        <TimeOffContent />
      </Suspense>
    </div>
  );
}

async function TimeOffContent() {
  await requireAdmin();
  const { today, upcoming } = await loadTimeOffPage();
  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[24rem_minmax(0,1fr)]">
      <TimeOffForm barbers={BARBERS.map((b) => ({ id: b.id, name: b.name }))} today={today} />
      <TimeOffList items={upcoming} />
    </div>
  );
}
