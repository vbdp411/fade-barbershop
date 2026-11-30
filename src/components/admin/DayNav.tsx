import Link from "next/link";
import { formatDateKeyLong } from "@/lib/format";
import { addDays, type DateKey } from "@/lib/time";

/** Prev / next / today, plus a native date picker that works without JS (GET form). */
export function DayNav({ date, today }: { date: DateKey; today: DateKey }) {
  const label = date === today ? "Today" : date === addDays(today, 1) ? "Tomorrow" : date === addDays(today, -1) ? "Yesterday" : null;
  return (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <p className="eyebrow text-pole-ink">{label ?? "Schedule"}</p>
        <h1 className="mt-2 text-display-sm">{formatDateKeyLong(date)}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link href={`/admin?date=${addDays(date, -1)}`} className="btn btn-ghost px-4" aria-label="Previous day">
          <span aria-hidden="true">←</span>
        </Link>
        {date !== today && (
          <Link href="/admin" className="btn btn-ghost px-4">
            Today
          </Link>
        )}
        <Link href={`/admin?date=${addDays(date, 1)}`} className="btn btn-ghost px-4" aria-label="Next day">
          <span aria-hidden="true">→</span>
        </Link>
        <form method="get" action="/admin" className="flex items-center gap-2">
          <label htmlFor="jump-date" className="sr-only">
            Go to date
          </label>
          <input id="jump-date" type="date" name="date" defaultValue={date} className="field-input w-auto py-2" />
          <button type="submit" className="btn bg-navy px-4 text-chalk">
            Go
          </button>
        </form>
      </div>
    </div>
  );
}
