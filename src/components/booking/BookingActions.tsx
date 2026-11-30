"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

/**
 * Add to calendar, copy link, cancel. Cancelling takes two taps
 * ("Cancel booking" → "Yes, cancel it"), so a stray tap can't lose a chair.
 */
export function BookingActions({
  token,
  canCancel,
  canAddToCalendar,
}: {
  token: string;
  canCancel: boolean;
  canAddToCalendar: boolean;
}) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const cancel = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error === "already_started" ? "This appointment has already started." : "Couldn't cancel. Try again.");
        setBusy(false);
        return;
      }
      router.replace(`/booking/${token}`);
      router.refresh();
    } catch {
      setError("Couldn't reach the shop. Check your connection and try again.");
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split("?")[0]);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (!canCancel && !canAddToCalendar) return null;

  return (
    <div className="mt-8 space-y-6">
      <div className="flex flex-wrap gap-4">
        {canAddToCalendar && (
          <a href={`/api/ics/${token}`} className="btn btn-primary" download="fade-booking.ics">
            Add to calendar
          </a>
        )}
        <button type="button" onClick={copy} className="btn btn-ghost">
          {copied ? "Link copied" : "Copy this link"}
        </button>
      </div>
      <p className="sr-only" role="status">
        {copied ? "Link copied to clipboard" : ""}
      </p>

      {canCancel && (
        <div className="border-t-rule border-navy pt-6">
          {!confirming ? (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="inline-flex min-h-tap items-center font-semibold text-pole-ink underline underline-offset-4"
            >
              Cancel booking
            </button>
          ) : (
            <div role="group" aria-label="Confirm cancellation" className="space-y-3">
              <p className="font-semibold">Cancel this booking? The time goes back on the calendar.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={cancel} disabled={busy} aria-busy={busy} className="btn bg-navy text-chalk">
                  {busy ? "Cancelling…" : "Yes, cancel it"}
                </button>
                <button type="button" onClick={() => setConfirming(false)} disabled={busy} className="btn btn-ghost">
                  Keep it
                </button>
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
