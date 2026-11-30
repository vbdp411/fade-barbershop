"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { addTimeOffAction, type TimeOffState } from "@/app/admin/actions";
import { formatClock } from "@/lib/format";

const TIMES = Array.from({ length: (22 - 7) * 4 + 1 }, (_, i) => 7 * 60 + i * 15);

export function TimeOffForm({ barbers, today }: { barbers: { id: string; name: string }[]; today: string }) {
  const [state, action, pending] = useActionState<TimeOffState, FormData>(addTimeOffAction, { status: "idle" });
  const [allDay, setAllDay] = useState(false);

  return (
    <form action={action} className="card h-fit space-y-5 p-6 shadow-poster" aria-labelledby="add-title">
      <h2 id="add-title" className="text-2xl">
        Add time off
      </h2>

      <div>
        <label htmlFor="barberId" className="field-label">
          Barber
        </label>
        <select id="barberId" name="barberId" required className="field-input">
          {barbers.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="date" className="field-label">
          Date
        </label>
        <input id="date" name="date" type="date" required min={today} defaultValue={today} className="field-input" />
      </div>

      <label className="flex min-h-tap cursor-pointer items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="allDay"
          checked={allDay}
          onChange={(e) => setAllDay(e.target.checked)}
          className="size-5 accent-[var(--c-navy)]"
        />
        Whole day off
      </label>

      {!allDay && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="fromMin" className="field-label">
              From
            </label>
            <select id="fromMin" name="fromMin" defaultValue={13 * 60} className="field-input">
              {TIMES.slice(0, -1).map((m) => (
                <option key={m} value={m}>
                  {formatClock(m)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="toMin" className="field-label">
              To
            </label>
            <select id="toMin" name="toMin" defaultValue={15 * 60} className="field-input">
              {TIMES.slice(1).map((m) => (
                <option key={m} value={m}>
                  {formatClock(m)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div>
        <label htmlFor="note" className="field-label">
          Note <span className="font-normal normal-case text-navy-muted">(optional)</span>
        </label>
        <input id="note" name="note" maxLength={120} placeholder="Dentist, vacation…" className="field-input" />
      </div>

      <button type="submit" disabled={pending} aria-busy={pending} className="btn btn-primary w-full">
        {pending ? "Saving…" : "Add time off"}
      </button>

      <div aria-live="polite">
        {state.status === "ok" && <p className="font-semibold">✓ {state.message}</p>}
        {state.status === "error" && (
          <div role="alert">
            <p className="field-error mt-0">{state.message}</p>
            {state.conflicts && (
              <ul className="mt-2 space-y-1 text-sm">
                {state.conflicts.map((c) => (
                  <li key={c.id}>
                    <Link href={c.href} className="underline underline-offset-4">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </form>
  );
}
