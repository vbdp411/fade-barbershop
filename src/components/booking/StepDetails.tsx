"use client";

import { useId, useState } from "react";
import { formatPhoneInput, normalizePhone } from "@/lib/format";
import type { Alternative } from "./types";

export interface Contact {
  name: string;
  phone: string;
}

type Errors = Partial<Record<keyof Contact, string>>;

function validate(c: Contact): Errors {
  const e: Errors = {};
  if (!c.name.trim()) e.name = "Tell us your name.";
  else if (c.name.trim().length > 60) e.name = "That name is a little long. 60 characters max.";
  if (!normalizePhone(c.phone)) e.phone = "Enter a 10-digit US phone number.";
  return e;
}

/**
 * Two fields only. Phone formats itself as you type and uses the numeric
 * keypad on phones. Errors show after you leave a field or press Book, never
 * while you're still typing.
 */
export function StepDetails({
  contact,
  onContactChange,
  onSubmit,
  submitting,
  serverErrors,
  conflict,
  onPickAlternative,
  formError,
}: {
  contact: Contact;
  onContactChange: (c: Contact) => void;
  onSubmit: () => void;
  submitting: boolean;
  serverErrors: Errors;
  conflict: { taken: string; alternatives: Alternative[] } | null;
  onPickAlternative: (alt: Alternative) => void;
  formError: string | null;
}) {
  const ids = { name: useId(), phone: useId(), nameErr: useId(), phoneErr: useId() };
  const [touched, setTouched] = useState<Partial<Record<keyof Contact, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const local = validate(contact);
  const errorFor = (k: keyof Contact): string | undefined => {
    if (serverErrors[k]) return serverErrors[k];
    return touched[k] || submitted ? local[k] : undefined;
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
        if (Object.keys(validate(contact)).length > 0) {
          const firstBad = validate(contact).name ? ids.name : ids.phone;
          document.getElementById(firstBad)?.focus();
          return;
        }
        onSubmit();
      }}
      className="max-w-xl space-y-6"
    >
      {conflict && (
        <div role="alert" className="border-rule border-navy bg-chalk-deep p-5 shadow-poster-sm">
          <p className="font-semibold">Someone just grabbed {conflict.taken}. Sorry about that.</p>
          {conflict.alternatives.length > 0 ? (
            <>
              <p className="mt-1 text-navy-muted">These are the closest open times:</p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {conflict.alternatives.map((alt) => (
                  <button key={alt.start} type="button" className="slot" onClick={() => onPickAlternative(alt)}>
                    <span className="block text-sm font-normal">{alt.dateLabel}</span>
                    {alt.label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="mt-1 text-navy-muted">Nothing else is open nearby. Try another day.</p>
          )}
        </div>
      )}

      <div>
        <label htmlFor={ids.name} className="field-label">
          Your name
        </label>
        <input
          id={ids.name}
          name="name"
          autoComplete="name"
          className="field-input"
          value={contact.name}
          maxLength={80}
          aria-invalid={Boolean(errorFor("name"))}
          aria-describedby={errorFor("name") ? ids.nameErr : undefined}
          onChange={(e) => onContactChange({ ...contact, name: e.target.value })}
          onBlur={() => setTouched((t) => ({ ...t, name: true }))}
        />
        {errorFor("name") && (
          <p id={ids.nameErr} className="field-error">
            {errorFor("name")}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={ids.phone} className="field-label">
          Mobile number
        </label>
        <input
          id={ids.phone}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(555) 123-4567"
          className="field-input"
          value={contact.phone}
          aria-invalid={Boolean(errorFor("phone"))}
          aria-describedby={`${ids.phone}-hint${errorFor("phone") ? ` ${ids.phoneErr}` : ""}`}
          onChange={(e) => onContactChange({ ...contact, phone: formatPhoneInput(e.target.value) })}
          onBlur={() => setTouched((t) => ({ ...t, phone: true }))}
        />
        <p id={`${ids.phone}-hint`} className="mt-2 text-sm text-navy-muted">
          Only used if your barber needs to reach you. No spam.
        </p>
        {errorFor("phone") && (
          <p id={ids.phoneErr} className="field-error">
            {errorFor("phone")}
          </p>
        )}
      </div>

      {formError && (
        <p role="alert" className="field-error">
          {formError}
        </p>
      )}

      <button type="submit" className="btn btn-primary w-full text-lg sm:w-auto" disabled={submitting} aria-busy={submitting}>
        {submitting ? "Booking…" : "Book it"}
      </button>
    </form>
  );
}
