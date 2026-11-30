import Link from "next/link";
import type { BarberColumn, DaySchedule, ScheduleBlock } from "@/lib/admin/schedule";
import { formatClock } from "@/lib/format";
import { DEFAULT_RULES } from "@/lib/slots/engine";
import { shopMinutes } from "@/lib/time";

/** 1 minute = 1.25px → a 60-minute cut is 75px tall, enough for two lines. */
const PPM = 1.25;

/**
 * Day view: one column per barber, time running down. Pure server markup:
 * blocks are links that open the booking panel via ?booking=, so it works without JS.
 */
export function ScheduleGrid({ day, selectedId, now }: { day: DaySchedule; selectedId: string | null; now: number }) {
  const from = Math.min(DEFAULT_RULES.openMin, ...day.columns.flatMap((c) => (c.shift ? [c.shift.startMin] : [])));
  const to = Math.max(DEFAULT_RULES.closeMin, ...day.columns.flatMap((c) => (c.shift ? [c.shift.endMin] : [])));
  const startHour = Math.floor(from / 60) * 60;
  const endHour = Math.ceil(to / 60) * 60;
  const height = (endHour - startHour) * PPM;
  const hours = Array.from({ length: (endHour - startHour) / 60 + 1 }, (_, i) => startHour + i * 60);
  const nowMin = day.date === day.today ? shopMinutes(now) : null;
  const top = (min: number) => (Math.min(Math.max(min, startHour), endHour) - startHour) * PPM;

  return (
    <section aria-labelledby="grid-title" className="min-w-0">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="grid-title" className="text-2xl">
          Chairs
        </h2>
        <Legend demo={day.demoFiller} />
      </div>
      <div className="overflow-x-auto border-rule border-navy bg-white">
        <div
          className="grid min-w-[40rem]"
          style={{ gridTemplateColumns: `4rem repeat(${day.columns.length}, minmax(11rem, 1fr))` }}
        >
          {/* Header row */}
          <div className="sticky left-0 z-10 border-b-rule border-r-rule border-navy bg-chalk" />
          {day.columns.map((c) => (
            <div key={c.id} className="border-b-rule border-r-rule border-navy bg-chalk px-3 py-2 last:border-r-0">
              <p className="font-bold">{c.name}</p>
              <p className="text-xs text-navy-muted">
                {c.shift ? `${formatClock(c.shift.startMin)} – ${formatClock(c.shift.endMin)}` : "Not working"}
              </p>
            </div>
          ))}

          {/* Time gutter */}
          <div className="sticky left-0 z-10 border-r-rule border-navy bg-chalk" style={{ height }} aria-hidden="true">
            <div className="relative h-full">
              {hours.map((m) => (
                <span key={m} className="absolute right-2 -translate-y-1/2 text-xs text-navy-muted first:translate-y-0" style={{ top: top(m) }}>
                  {formatClock(m)}
                </span>
              ))}
            </div>
          </div>

          {day.columns.map((c) => (
            <Column key={c.id} column={c} hours={hours} top={top} height={height} startHour={startHour} endHour={endHour} nowMin={nowMin} selectedId={selectedId} date={day.date} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Column({
  column,
  hours,
  top,
  height,
  startHour,
  endHour,
  nowMin,
  selectedId,
  date,
}: {
  column: BarberColumn;
  hours: number[];
  top: (min: number) => number;
  height: number;
  startHour: number;
  endHour: number;
  nowMin: number | null;
  selectedId: string | null;
  date: string;
}) {
  const { shift } = column;
  return (
    <div className="relative border-r border-navy/20 last:border-r-0" style={{ height }} aria-label={`${column.name}'s day`} role="group">
      {/* Hour lines */}
      {hours.map((m) => (
        <div key={m} className="absolute inset-x-0 border-t border-navy/10" style={{ top: top(m) }} aria-hidden="true" />
      ))}

      {/* Outside the shift: greyed out */}
      {!shift ? (
        <div className="bg-hatch absolute inset-0 grid place-items-center" aria-hidden="true">
          <span className="eyebrow bg-chalk px-2 py-1 text-navy-muted">Day off</span>
        </div>
      ) : (
        <>
          <div className="absolute inset-x-0 bg-chalk-deep/70" style={{ top: 0, height: top(shift.startMin) }} aria-hidden="true" />
          <div className="absolute inset-x-0 bg-chalk-deep/70" style={{ top: top(shift.endMin), bottom: 0 }} aria-hidden="true" />
        </>
      )}

      {column.blocks
        .filter((b) => b.endMin > startHour && b.startMin < endHour)
        .map((b, i) => (
          <Block key={b.kind === "booking" ? b.booking.id : `${b.kind}-${i}`} block={b} top={top} selectedId={selectedId} date={date} />
        ))}

      {nowMin !== null && nowMin >= startHour && nowMin <= endHour && (
        <div className="pointer-events-none absolute inset-x-0 z-[5] border-t-2 border-pole" style={{ top: top(nowMin) }} aria-hidden="true">
          <span className="absolute -left-1 -top-[5px] size-2 rounded-full bg-pole" />
        </div>
      )}
    </div>
  );
}

function Block({
  block,
  top,
  selectedId,
  date,
}: {
  block: ScheduleBlock;
  top: (min: number) => number;
  selectedId: string | null;
  date: string;
}) {
  const style = { top: top(block.startMin), height: Math.max(top(block.endMin) - top(block.startMin), 18) };
  const time = `${formatClock(block.startMin)} – ${formatClock(block.endMin)}`;

  switch (block.kind) {
    case "booking": {
      const b = block.booking;
      const selected = b.id === selectedId;
      return (
        <Link
          href={`/admin?date=${date}&booking=${b.id}`}
          scroll={false}
          aria-current={selected ? "true" : undefined}
          className={`absolute inset-x-1 z-[2] overflow-hidden border-rule border-navy px-2 py-1 text-sm leading-tight transition-transform duration-fast ease-snap hover:-translate-y-0.5 ${
            selected ? "bg-navy text-chalk shadow-poster-sm" : "bg-sky"
          }`}
          style={style}
        >
          <span className="block font-bold">{b.customerName}</span>
          <span className="block text-xs">
            {formatClock(block.startMin)} · {b.serviceName}
          </span>
        </Link>
      );
    }
    case "demo":
      return (
        <div
          className="bg-hatch absolute inset-x-1 z-[1] overflow-hidden border border-navy/40 px-2 py-1 text-xs leading-tight text-navy-muted"
          style={style}
          title={`${time} · demo booking`}
        >
          <span className="bg-white/80 px-1">Booked · demo</span>
        </div>
      );
    case "time_off":
      return (
        <div className="absolute inset-x-1 z-[3] overflow-hidden border-rule border-navy" style={style}>
          <div className="bg-pole-stripes absolute inset-0 opacity-30" aria-hidden="true" />
          <span className="relative m-1 inline-block bg-chalk px-1.5 py-0.5 text-xs font-bold">
            {block.timeOffKind === "day_off" ? "Day off" : "Off"}
            {block.note ? ` · ${block.note}` : ""}
          </span>
        </div>
      );
    case "break":
      return (
        <div className="absolute inset-x-1 z-[1] grid place-items-center bg-chalk-deep text-xs font-semibold uppercase tracking-wider text-navy-muted" style={style} title={time}>
          Break
        </div>
      );
  }
}

function Legend({ demo }: { demo: boolean }) {
  const item = "inline-flex items-center gap-2";
  const swatch = "inline-block h-3 w-5 border border-navy";
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-navy-muted">
      <li className={item}>
        <span className={`${swatch} bg-sky`} aria-hidden="true" /> Booking
      </li>
      {demo && (
        <li className={item}>
          <span className={`${swatch} bg-hatch`} aria-hidden="true" /> Demo filler
        </li>
      )}
      <li className={item}>
        <span className={`${swatch} bg-pole-stripes opacity-60`} aria-hidden="true" /> Time off
      </li>
      <li className={item}>
        <span className={`${swatch} bg-chalk-deep`} aria-hidden="true" /> Break / closed
      </li>
    </ul>
  );
}
