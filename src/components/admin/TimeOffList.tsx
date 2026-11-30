import Link from "next/link";
import { deleteTimeOffAction } from "@/app/admin/actions";
import type { AdminTimeOff } from "@/lib/admin/schedule";
import { formatDate, formatTime } from "@/lib/format";
import { shopDateKey } from "@/lib/time";

export function TimeOffList({ items }: { items: AdminTimeOff[] }) {
  return (
    <section aria-labelledby="upcoming-title">
      <h2 id="upcoming-title" className="mb-3 text-2xl">
        Coming up <span className="text-navy-muted">(next 60 days)</span>
      </h2>
      {items.length === 0 ? (
        <p className="border-rule border-dashed border-navy/40 p-6 text-navy-muted">
          Nobody&apos;s off. Everyone&apos;s on their regular schedule.
        </p>
      ) : (
        <ul className="divide-y divide-navy/15 border-rule border-navy bg-white">
          {items.map((t) => (
            <li key={t.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-bold">
                  {t.barberName}
                  <span className="ml-2 eyebrow text-navy-muted">{t.kind === "day_off" ? "Day off" : "Time off"}</span>
                </p>
                <p className="text-sm">
                  <Link href={`/admin?date=${shopDateKey(t.start)}`} className="underline underline-offset-4">
                    {formatDate(t.start)}
                  </Link>
                  {t.kind === "day_off" ? ", all day" : `, ${formatTime(t.start)} – ${formatTime(t.end)}`}
                  {t.note && <span className="text-navy-muted"> · {t.note}</span>}
                </p>
              </div>
              <form action={deleteTimeOffAction}>
                <input type="hidden" name="id" value={t.id} />
                <button type="submit" className="inline-flex min-h-tap items-center text-sm font-semibold text-pole-ink underline underline-offset-4">
                  Remove<span className="sr-only"> time off for {t.barberName} on {formatDate(t.start)}</span>
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
