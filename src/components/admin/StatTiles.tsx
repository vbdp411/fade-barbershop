import type { DaySchedule } from "@/lib/admin/schedule";
import { formatPrice, formatTime } from "@/lib/format";

export function StatTiles({ stats, isToday }: { stats: DaySchedule["stats"]; isToday: boolean }) {
  const tiles: { label: string; value: string; note?: string }[] = [
    {
      label: "Appointments",
      value: String(stats.appointments),
      note: stats.cancelled > 0 ? `${stats.cancelled} cancelled` : undefined,
    },
    { label: "Expected revenue", value: formatPrice(stats.revenueUsd), note: "Paid at the shop" },
    { label: "Chair time booked", value: `${Math.round(stats.utilization * 100)}%`, note: "Of working hours" },
    isToday
      ? {
          label: "Next up",
          value: stats.nextUp ? formatTime(stats.nextUp.start) : "—",
          note: stats.nextUp ? `${stats.nextUp.customerName} · ${stats.nextUp.barberName.split(" ")[0]}` : "Nothing left today",
        }
      : { label: "Avg. ticket", value: stats.appointments ? formatPrice(stats.revenueUsd / stats.appointments) : "—" },
  ];

  return (
    <dl className="grid grid-cols-2 border-l-rule border-t-rule border-navy lg:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="border-b-rule border-r-rule border-navy p-4 md:p-5">
          <dt className="eyebrow text-navy-muted">{t.label}</dt>
          <dd className="mt-2 font-display text-4xl leading-none md:text-5xl">{t.value}</dd>
          {t.note && <dd className="mt-2 truncate text-sm text-navy-muted">{t.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
