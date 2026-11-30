import Link from "next/link";
import type { AdminBooking } from "@/lib/admin/schedule";
import { formatDate, formatPrice, formatTime } from "@/lib/format";
import { CancelBookingButton } from "./CancelBookingButton";

export function BookingPanel({ booking: b, date, now }: { booking: AdminBooking; date: string; now: number }) {
  const cancelled = b.status === "cancelled";
  const past = b.end <= now;
  const status = cancelled ? "Cancelled" : past ? "Done" : b.start <= now ? "In the chair" : "Confirmed";

  return (
    <aside aria-labelledby="booking-title" className="card h-fit p-6 shadow-poster xl:sticky xl:top-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className={`eyebrow ${cancelled ? "text-navy-muted" : "text-pole-ink"}`}>{status}</p>
          <h2 id="booking-title" className={`mt-2 text-3xl ${cancelled ? "line-through" : ""}`}>
            {b.customerName}
          </h2>
        </div>
        <Link
          href={`/admin?date=${date}`}
          scroll={false}
          className="inline-flex min-h-tap min-w-tap items-center justify-center text-2xl leading-none"
          aria-label="Close booking details"
        >
          ×
        </Link>
      </div>

      <dl className="mt-4 divide-y divide-navy/15">
        {[
          ["Phone", b.phoneHref ? <a key="p" href={b.phoneHref} className="underline underline-offset-4">{b.phone}</a> : b.phone],
          ["Service", `${b.serviceName} · ${formatPrice(b.priceUsd)}`],
          ["Barber", b.barberName],
          ["When", `${formatDate(b.start)}, ${formatTime(b.start)} – ${formatTime(b.end)}`],
          ["Booked", `${formatDate(b.createdAt)} at ${formatTime(b.createdAt)}`],
        ].map(([k, v]) => (
          <div key={k as string} className="py-2">
            <dt className="text-xs uppercase tracking-wider text-navy-muted">{k}</dt>
            <dd className="font-semibold">{v}</dd>
          </div>
        ))}
      </dl>

      {!cancelled && !past && <CancelBookingButton id={b.id} />}
    </aside>
  );
}
