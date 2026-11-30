import Link from "next/link";
import type { AdminBooking } from "@/lib/admin/schedule";
import { formatPrice, formatTime } from "@/lib/format";

/** The same day as a list: easier on phones than the grid, and shows cancellations too. */
export function BookingsTable({ bookings, date, selectedId }: { bookings: AdminBooking[]; date: string; selectedId: string | null }) {
  return (
    <section aria-labelledby="list-title">
      <h2 id="list-title" className="mb-3 text-2xl">
        All bookings <span className="text-navy-muted">({bookings.length})</span>
      </h2>
      {bookings.length === 0 ? (
        <p className="border-rule border-dashed border-navy/40 p-6 text-navy-muted">
          No online bookings for this day yet.
        </p>
      ) : (
        <div className="overflow-x-auto border-rule border-navy">
          <table className="w-full min-w-[40rem] text-left">
            <thead className="bg-chalk-deep text-xs uppercase tracking-wider">
              <tr>
                {["Time", "Customer", "Service", "Barber", "Price", "Status"].map((h) => (
                  <th key={h} scope="col" className="px-4 py-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/15 bg-white">
              {bookings.map((b) => {
                const cancelled = b.status === "cancelled";
                return (
                  <tr key={b.id} className={b.id === selectedId ? "bg-sky/40" : cancelled ? "text-navy-muted" : undefined}>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold">{formatTime(b.start)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/admin?date=${date}&booking=${b.id}`} scroll={false} className="font-semibold underline underline-offset-4">
                        {b.customerName}
                      </Link>
                      <span className="block text-xs text-navy-muted">{b.phone}</span>
                    </td>
                    <td className="px-4 py-3">{b.serviceName}</td>
                    <td className="px-4 py-3">{b.barberName}</td>
                    <td className={`px-4 py-3 ${cancelled ? "line-through" : ""}`}>{formatPrice(b.priceUsd)}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-2 text-sm">
                        <span className={`size-2 rounded-full ${cancelled ? "bg-navy-muted" : "bg-pole"}`} aria-hidden="true" />
                        {cancelled ? "Cancelled" : "Confirmed"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
