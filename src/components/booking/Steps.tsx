"use client";

import { useState } from "react";
import { Portrait } from "@/components/barbers/Portrait";
import { PoleMark } from "@/components/layout/Logo";
import { formatDateKey, formatDuration, formatPrice } from "@/lib/format";
import { prefersReducedMotion } from "@/lib/motion";
import { addDays, weekdayOf, type DateKey } from "@/lib/time";
import { ANY, type BarberOption, type DaysResponse, type ServiceOption, type SlotsResponse } from "./types";

/**
 * Tap → the choice lights up → we move on by ourselves.
 * The short pause lets people see what they picked; with reduced motion it's instant.
 */
function usePick<T>(onPick: (value: T) => void) {
  const [picked, setPicked] = useState<T | null>(null);
  const pick = (value: T) => {
    setPicked(value);
    window.setTimeout(() => onPick(value), prefersReducedMotion() ? 0 : 220);
  };
  return [picked, pick] as const;
}

const optionClass =
  "group flex w-full min-h-tap items-center gap-4 border-rule border-navy bg-chalk p-4 text-left transition-[transform,background-color] duration-fast ease-snap hover:-translate-y-0.5 aria-pressed:bg-sky aria-pressed:shadow-poster-sm";

/* ------------------------------------------------------------------ */

export function StepService({
  services,
  selected,
  barberName,
  onPick,
  onShowAllBarbers,
}: {
  services: ServiceOption[];
  selected: string | null;
  barberName: string | null;
  onPick: (id: string) => void;
  onShowAllBarbers: () => void;
}) {
  const [picked, pick] = usePick(onPick);
  const current = picked ?? selected;
  return (
    <>
      {barberName && (
        <p className="mb-4 text-navy-muted">
          Showing what {barberName} offers.{" "}
          <button type="button" onClick={onShowAllBarbers} className="min-h-tap font-semibold text-navy underline underline-offset-4">
            See every service
          </button>
        </p>
      )}
      <ul className="grid gap-3 sm:grid-cols-2">
        {services.map((s) => (
          <li key={s.id}>
            <button type="button" aria-pressed={current === s.id} onClick={() => pick(s.id)} className={optionClass}>
              <span className="flex-1">
                <span className="block font-display text-2xl uppercase">{s.name}</span>
                <span className="text-navy-muted">{formatDuration(s.durationMin)}</span>
              </span>
              <span className="font-display text-3xl text-pole">{formatPrice(s.priceUsd)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function StepBarber({
  barbers,
  selected,
  onPick,
}: {
  barbers: BarberOption[];
  selected: string | null;
  onPick: (id: string) => void;
}) {
  const [picked, pick] = usePick(onPick);
  const current = picked ?? selected;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {barbers.length > 1 && (
        <li className="sm:col-span-2">
          <button type="button" aria-pressed={current === ANY} onClick={() => pick(ANY)} className={optionClass}>
            <span className="flex h-16 w-16 shrink-0 items-center justify-center border-rule border-navy bg-chalk">
              <PoleMark className="h-12 w-4" />
            </span>
            <span className="flex-1">
              <span className="block font-display text-2xl uppercase">Any available</span>
              <span className="text-navy-muted">Most open times. We&apos;ll pick who&apos;s free.</span>
            </span>
          </button>
        </li>
      )}
      {barbers.map((b) => (
        <li key={b.id}>
          <button type="button" aria-pressed={current === b.id} onClick={() => pick(b.id)} className={optionClass}>
            <span className="h-16 w-16 shrink-0 overflow-hidden border-rule border-navy">
              <Portrait id={b.portrait} name={b.name} className="h-full w-full" />
            </span>
            <span className="flex-1">
              <span className="block font-display text-2xl uppercase">{b.name}</span>
              <span className="text-navy-muted">{b.specialty}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function StepDate({
  data,
  loading,
  error,
  selected,
  onPick,
  onRetry,
}: {
  data: DaysResponse | undefined;
  loading: boolean;
  error: boolean;
  selected: DateKey | null;
  onPick: (date: DateKey) => void;
  onRetry: () => void;
}) {
  const [picked, pick] = usePick(onPick);
  const current = picked ?? selected;

  if (error) return <LoadError onRetry={onRetry} />;
  if (loading || !data) return <GridSkeleton cells={35} cols="grid-cols-7" label="Loading open days" />;

  const available = new Map(data.days.map((d) => [d.date, d.available]));
  const first = data.days[0].date;
  const last = data.days.at(-1)!.date;
  const gridStart = addDays(first, -weekdayOf(first));
  const gridEnd = addDays(last, 6 - weekdayOf(last));
  const cells: DateKey[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) cells.push(d);
  const nextOpen = data.days.find((d) => d.available)?.date;

  return (
    <>
      {nextOpen ? (
        <button type="button" onClick={() => pick(nextOpen)} className="btn btn-ghost mb-6 w-full justify-between sm:w-auto">
          <span>First opening</span>
          <span className="font-display text-xl">{formatDateKey(nextOpen)} →</span>
        </button>
      ) : (
        <p className="mb-6 border-rule border-navy bg-chalk-deep p-4" role="status">
          Fully booked for the next 30 days. Try another barber or service.
        </p>
      )}

      <div role="group" aria-label="Choose a date">
        <div className="grid grid-cols-7 gap-1 text-center" aria-hidden="true">
          {WEEKDAYS.map((w) => (
            <span key={w} className="eyebrow py-2 text-navy-muted">
              {w}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d) => {
            const inRange = d >= first && d <= last;
            if (!inRange) return <span key={d} aria-hidden="true" />;
            const open = available.get(d) === true;
            const [, m, day] = d.split("-").map(Number);
            const showMonth = day === 1 || d === first;
            return (
              <button
                key={d}
                type="button"
                disabled={!open}
                aria-pressed={current === d}
                aria-label={`${formatDateKey(d)}${open ? "" : ", fully booked"}`}
                onClick={() => pick(d)}
                className="slot flex aspect-square min-h-tap flex-col items-center justify-center p-0 aria-pressed:bg-sky"
              >
                {showMonth && <span className="text-[0.65rem] uppercase leading-none tracking-wider">{MONTHS[m - 1]}</span>}
                <span className="font-display text-xl leading-none sm:text-2xl">{day}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="mt-4 text-sm text-navy-muted">Crossed-out days are fully booked or the shop&apos;s closed for that barber.</p>
    </>
  );
}

/* ------------------------------------------------------------------ */

const PARTS = [
  { label: "Morning", test: (h: number) => h < 12 },
  { label: "Afternoon", test: (h: number) => h >= 12 && h < 17 },
  { label: "Evening", test: (h: number) => h >= 17 },
];

function hour24(label: string) {
  const [, hh, ap] = /^(\d+):\d{2} (AM|PM)$/.exec(label) ?? [];
  const h = Number(hh) % 12;
  return ap === "PM" ? h + 12 : h;
}

export function StepTime({
  data,
  loading,
  error,
  selected,
  date,
  onPick,
  onChangeDate,
  onRetry,
}: {
  data: SlotsResponse | undefined;
  loading: boolean;
  error: boolean;
  selected: string | null;
  date: DateKey;
  onPick: (iso: string) => void;
  onChangeDate: () => void;
  onRetry: () => void;
}) {
  const [picked, pick] = usePick(onPick);
  const current = picked ?? selected;

  if (error) return <LoadError onRetry={onRetry} />;
  if (loading || !data) return <GridSkeleton cells={12} cols="grid-cols-3 sm:grid-cols-4" label="Loading open times" />;

  if (data.slots.length === 0) {
    return (
      <div className="border-rule border-navy bg-chalk-deep p-6" role="status">
        <p className="font-semibold">{formatDateKey(date)} just filled up.</p>
        <button type="button" onClick={onChangeDate} className="btn btn-ghost mt-4">
          Pick another day
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {PARTS.map((part) => {
        const slots = data.slots.filter((s) => part.test(hour24(s.label)));
        if (slots.length === 0) return null;
        return (
          <div key={part.label} role="group" aria-label={part.label}>
            <h3 className="eyebrow mb-3 text-navy-muted">{part.label}</h3>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
              {slots.map((s) => (
                <button
                  key={s.start}
                  type="button"
                  aria-pressed={current === s.start}
                  onClick={() => pick(s.start)}
                  className="slot aria-pressed:-translate-x-0.5 aria-pressed:-translate-y-0.5"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function GridSkeleton({ cells, cols, label }: { cells: number; cols: string; label: string }) {
  return (
    <div role="status" aria-label={label} className={`grid ${cols} gap-1.5`}>
      {Array.from({ length: cells }, (_, i) => (
        <span key={i} className="h-tap animate-pulse bg-chalk-deep" />
      ))}
    </div>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div role="alert" className="border-rule border-pole-ink p-6">
      <p className="font-semibold">Couldn&apos;t load the schedule. Check your connection.</p>
      <button type="button" onClick={onRetry} className="btn btn-ghost mt-4">
        Try again
      </button>
    </div>
  );
}
