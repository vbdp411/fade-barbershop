"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";
import { cancelBookingAction } from "@/app/admin/actions";

/** Two taps, like the customer-side cancel: a misclick shouldn't free a chair. */
export function CancelBookingButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="mt-4 inline-flex min-h-tap items-center font-semibold text-pole-ink underline underline-offset-4"
      >
        Cancel booking
      </button>
    );
  }

  return (
    <form action={cancelBookingAction} className="mt-4 space-y-3 border-t-rule border-navy pt-4" aria-label="Confirm cancellation">
      <input type="hidden" name="id" value={id} />
      <p className="font-semibold">Cancel this booking? The slot opens up for online booking again.</p>
      <p className="text-sm text-navy-muted">Let the customer know: they don&apos;t get a message from the site yet.</p>
      <div className="flex flex-wrap gap-3">
        <ConfirmButton />
        <button type="button" onClick={() => setConfirming(false)} className="btn btn-ghost">
          Keep it
        </button>
      </div>
    </form>
  );
}

function ConfirmButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className="btn bg-navy text-chalk">
      {pending ? "Cancelling…" : "Yes, cancel it"}
    </button>
  );
}
