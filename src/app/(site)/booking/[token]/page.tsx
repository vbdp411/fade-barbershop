import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BookingActions } from "@/components/booking/BookingActions";
import { SHOP } from "@/content/shop";
import { getBookingByToken } from "@/lib/booking/manage";
import { formatDate, formatDuration, formatPrice, formatTime } from "@/lib/format";

export const metadata: Metadata = {
  title: "Your booking",
  robots: { index: false, follow: false },
  referrer: "no-referrer", // the URL is the cancel key: never leak it to other sites
};

export default function BookingPage(props: PageProps<"/booking/[token]">) {
  return (
    <div className="container-page py-10 md:py-16">
      <Suspense fallback={<div role="status" aria-label="Loading your booking" className="h-96 animate-pulse bg-chalk-deep" />}>
        <BookingDetails {...props} />
      </Suspense>
    </div>
  );
}

async function BookingDetails({ params, searchParams }: PageProps<"/booking/[token]">) {
  const { token } = await params;
  const { new: isNew } = await searchParams;
  const view = await getBookingByToken(token);
  if (!view) notFound();

  const { booking } = view;
  const cancelled = booking.status === "cancelled";
  const justBooked = isNew === "1" && !cancelled;

  const heading = cancelled ? "Booking cancelled." : justBooked ? "You're booked." : view.isPast ? "Hope it was a good one." : "Your booking";

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_22rem] md:gap-14">
      <div>
        <p className="eyebrow text-pole-ink">{cancelled ? "Cancelled" : justBooked ? "Confirmed" : "Booking"}</p>
        <h1 className="mt-3 text-display-lg">
          <span className="line-mask">
            <span className={justBooked ? "text-pole" : undefined}>{heading}</span>
          </span>
        </h1>
        <p className="fade-up mt-6 max-w-prose text-lg" style={{ "--delay": "250ms" } as React.CSSProperties}>
          {cancelled
            ? "Your chair has been released. Plans change. Book again whenever you're ready."
            : justBooked
              ? `See you ${formatDate(booking.start)} at ${formatTime(booking.start)}. Bookmark this page: it's your link to add the visit to your calendar or cancel it.`
              : "Bookmark this page. It's your link to add the visit to your calendar or cancel it."}
        </p>

        <BookingActions
          token={token}
          canCancel={!cancelled && !view.isPast}
          canAddToCalendar={!cancelled && !view.isPast}
        />
        {cancelled && (
          <Link href="/book" className="btn btn-primary mt-8">
            Book again
          </Link>
        )}
      </div>

      <aside aria-label="Booking details" className={`card p-6 shadow-poster ${cancelled ? "opacity-70" : ""}`}>
        <dl className="divide-y divide-navy/15">
          {[
            ["Service", `${view.serviceName} · ${formatDuration(view.durationMin)}`],
            ["Barber", view.barberName],
            ["Date", formatDate(booking.start)],
            ["Time", `${formatTime(booking.start)} – ${formatTime(booking.end)} ET`],
            ["Where", `${SHOP.street}, ${SHOP.city}`],
          ].map(([k, v]) => (
            <div key={k} className="py-2">
              <dt className="text-xs uppercase tracking-wider text-navy-muted">{k}</dt>
              <dd className={`font-semibold ${cancelled ? "line-through" : ""}`}>{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 flex items-baseline justify-between border-t-rule border-navy pt-3">
          <span className="font-semibold uppercase tracking-wider">Pay at the shop</span>
          <span className="font-display text-3xl text-pole">{formatPrice(view.priceUsd)}</span>
        </p>
        <p className="mt-3 text-xs text-navy-muted">{SHOP.disclaimer}</p>
      </aside>
    </div>
  );
}
