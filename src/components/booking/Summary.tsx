import { formatDateKey, formatDuration, formatPrice, formatTime } from "@/lib/format";
import { ANY, type BarberOption, type Selection, type ServiceOption, type StepId } from "./types";

/**
 * "What you've picked so far", always visible: a sidebar on desktop and a
 * compact block on phones. Each line jumps back to its step.
 */
export function Summary({
  selection,
  service,
  barber,
  onEdit,
  current,
}: {
  selection: Selection;
  service: ServiceOption | undefined;
  barber: BarberOption | undefined;
  onEdit: (step: StepId) => void;
  current: StepId;
}) {
  const rows: { step: StepId; label: string; value: string | null }[] = [
    { step: "service", label: "Service", value: service ? `${service.name} · ${formatDuration(service.durationMin)}` : null },
    { step: "barber", label: "Barber", value: selection.barber === ANY ? "Any available" : barber?.name ?? null },
    { step: "date", label: "Date", value: selection.date ? formatDateKey(selection.date) : null },
    { step: "time", label: "Time", value: selection.time ? `${formatTime(Date.parse(selection.time))} ET` : null },
  ];

  return (
    <aside aria-label="Your booking" className="card p-5 shadow-poster md:sticky md:top-24">
      <h2 className="eyebrow">Your booking</h2>
      <dl className="mt-3 divide-y divide-navy/15">
        {rows.map((r) => (
          <div key={r.step} className="py-1">
            <dt className="text-xs uppercase tracking-wider text-navy-muted">{r.label}</dt>
            <dd className="flex min-h-tap items-center justify-between gap-3">
              <span className={`min-w-0 truncate font-semibold ${r.value ? "" : "text-navy-muted"}`}>{r.value ?? "—"}</span>
              {r.value && r.step !== current && (
                <button
                  type="button"
                  onClick={() => onEdit(r.step)}
                  className="min-h-tap shrink-0 px-2 text-sm font-semibold underline underline-offset-4"
                >
                  Change<span className="sr-only"> {r.label.toLowerCase()}</span>
                </button>
              )}
            </dd>
          </div>
        ))}
      </dl>
      {service && (
        <p className="mt-3 flex items-baseline justify-between border-t-rule border-navy pt-3">
          <span className="font-semibold uppercase tracking-wider">Total</span>
          <span className="font-display text-3xl text-pole">{formatPrice(service.priceUsd)}</span>
        </p>
      )}
      <p className="mt-2 text-xs text-navy-muted">Pay at the shop. Free cancellation from your confirmation page.</p>
    </aside>
  );
}
