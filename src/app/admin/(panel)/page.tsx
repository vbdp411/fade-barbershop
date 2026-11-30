import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingPanel } from "@/components/admin/BookingPanel";
import { BookingsTable } from "@/components/admin/BookingsTable";
import { DayNav } from "@/components/admin/DayNav";
import { ScheduleGrid } from "@/components/admin/ScheduleGrid";
import { StatTiles } from "@/components/admin/StatTiles";
import { requireAdmin } from "@/lib/admin/auth";
import { loadSchedulePage } from "@/lib/admin/schedule";

export const metadata: Metadata = { title: "Schedule" };

export default function SchedulePage(props: PageProps<"/admin">) {
  return (
    <div className="container-page py-8 md:py-10">
      <Suspense fallback={<div role="status" aria-label="Loading schedule" className="h-[40rem] animate-pulse bg-chalk-deep" />}>
        <Schedule {...props} />
      </Suspense>
    </div>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

async function Schedule({ searchParams }: PageProps<"/admin">) {
  await requireAdmin();
  const params = await searchParams;
  const { now, day, selected } = await loadSchedulePage(one(params.date), one(params.booking));

  return (
    <div className="space-y-8">
      <DayNav date={day.date} today={day.today} />
      <StatTiles stats={day.stats} isToday={day.date === day.today} />

      <div className={selected ? "grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]" : undefined}>
        <ScheduleGrid day={day} selectedId={selected?.id ?? null} now={now} />
        {selected && <BookingPanel booking={selected} date={day.date} now={now} />}
      </div>

      <BookingsTable bookings={day.bookings} date={day.date} selectedId={selected?.id ?? null} />
    </div>
  );
}
