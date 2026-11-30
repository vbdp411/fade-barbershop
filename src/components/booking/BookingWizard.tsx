"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { formatDateKey, formatTime } from "@/lib/format";
import { EASE, gsap, prefersReducedMotion, useGSAP } from "@/lib/motion";
import { isDateKey, shopDateKey } from "@/lib/time";
import { Progress } from "./Progress";
import { StepDetails, type Contact } from "./StepDetails";
import { StepBarber, StepDate, StepService, StepTime } from "./Steps";
import { Summary } from "./Summary";
import {
  ANY,
  STEPS,
  type Alternative,
  type BarberOption,
  type DaysResponse,
  type Selection,
  type ServiceOption,
  type SlotsResponse,
  type StepId,
} from "./types";
import { useJson } from "./useJson";

const TITLES: Record<StepId, string> = {
  service: "What are we doing today?",
  barber: "Who's cutting?",
  date: "Pick a day",
  time: "Pick a time",
  details: "Last thing: who are you?",
};

const indexOf = (id: StepId) => STEPS.findIndex((s) => s.id === id);

/**
 * Booking flow: service → barber → date → time → details.
 *
 * All selections live in the URL (?service=…&barber=…&date=…&time=…&step=…),
 * so the browser Back button works, a refresh keeps your place, and links
 * like /book?barber=dee can jump in halfway. Name and phone stay in memory only.
 */
export function BookingWizard({ services, barbers }: { services: ServiceOption[]; barbers: BarberOption[] }) {
  const params = useSearchParams();
  const router = useRouter();

  // ---- Read + sanitize the selection from the URL -------------------------
  const serviceParam = params.get("service");
  const barberParam = params.get("barber");
  const service = services.find((s) => s.id === serviceParam);
  const namedBarber = barbers.find((b) => b.id === barberParam);
  const barberValid = barberParam === ANY || (namedBarber && (!service || namedBarber.serviceIds.includes(service.id)));
  const dateParam = params.get("date");
  const timeParam = params.get("time");

  const selection: Selection = {
    service: service?.id ?? null,
    barber: barberValid ? barberParam : null,
    date: isDateKey(dateParam) ? dateParam : null,
    time: timeParam && !Number.isNaN(Date.parse(timeParam)) ? timeParam : null,
  };
  // A time must belong to the selected date.
  if (selection.time && (!selection.date || shopDateKey(Date.parse(selection.time)) !== selection.date)) {
    selection.time = null;
  }
  if (!selection.service || !selection.barber) {
    selection.date = null;
    selection.time = null;
  }

  const firstMissing: StepId = !selection.service
    ? "service"
    : !selection.barber
      ? "barber"
      : !selection.date
        ? "date"
        : !selection.time
          ? "time"
          : "details";
  const requested = params.get("step") as StepId | null;
  const step: StepId =
    requested && indexOf(requested) >= 0 && indexOf(requested) <= indexOf(firstMissing) ? requested : firstMissing;

  // ---- Navigation ---------------------------------------------------------
  const navigate = (next: Selection, nextStep: StepId) => {
    const q = new URLSearchParams();
    if (next.service) q.set("service", next.service);
    if (next.barber) q.set("barber", next.barber);
    if (next.date) q.set("date", next.date);
    if (next.time) q.set("time", next.time);
    q.set("step", nextStep);
    router.push(`/book?${q.toString()}`, { scroll: false });
  };

  const afterPick = (next: Selection, fallback: StepId): StepId => {
    // Skip steps that are already answered (e.g. barber preselected from /barbers).
    if (!next.barber) return "barber";
    if (!next.date) return "date";
    if (!next.time) return "time";
    return fallback;
  };

  // ---- Data ---------------------------------------------------------------
  const [nonce, setNonce] = useState(0);
  const base = selection.service && selection.barber ? `service=${selection.service}&barber=${selection.barber}` : null;
  const days = useJson<DaysResponse>(base && (step === "date" || step === "time") ? `/api/availability/days?${base}&n=${nonce}` : null);
  const slots = useJson<SlotsResponse>(
    base && selection.date && step === "time" ? `/api/availability/slots?${base}&date=${selection.date}&n=${nonce}` : null,
  );

  // ---- Submit -------------------------------------------------------------
  const [contact, setContact] = useState<Contact>({ name: "", phone: "" });
  const [submitting, setSubmitting] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<keyof Contact, string>>>({});
  const [conflict, setConflict] = useState<{ taken: string; alternatives: Alternative[] } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const submit = async () => {
    if (!selection.service || !selection.barber || !selection.time) return;
    setSubmitting(true);
    setServerErrors({});
    setFormError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selection.service,
          barberId: selection.barber,
          start: selection.time,
          name: contact.name,
          phone: contact.phone,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.status === 201) {
        router.push(`/booking/${body.token}?new=1`);
        return; // keep the button disabled while we navigate
      }
      if (res.status === 409) {
        setConflict({ taken: formatTime(Date.parse(selection.time)), alternatives: body.alternatives ?? [] });
        setNonce((n) => n + 1);
      } else if (res.status === 422) {
        const f = body.fields ?? {};
        setServerErrors({ name: f.name?.[0], phone: f.phone?.[0] });
      } else if (body.error === "invalid_slot") {
        setFormError("That time isn't bookable anymore. Pick another one.");
      } else {
        setFormError("Something went wrong on our end. Try again in a moment.");
      }
    } catch {
      setFormError("Couldn't reach the shop. Check your connection and try again.");
    }
    setSubmitting(false);
  };

  // ---- Step transition: slide + fade, focus the new heading ----------------
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const prevStep = useRef<StepId | null>(null);

  useGSAP(
    () => {
      const prev = prevStep.current;
      prevStep.current = step;
      if (prev === null || prev === step) return;

      headingRef.current?.focus({ preventScroll: true });
      const top = panelRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 80) window.scrollBy({ top: top - 96 });

      if (prefersReducedMotion() || !panelRef.current) return;
      const dir = indexOf(step) > indexOf(prev) ? 1 : -1;
      gsap.fromTo(panelRef.current, { x: 32 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: EASE });
    },
    { dependencies: [step] },
  );

  // ---- Render -------------------------------------------------------------
  const eligibleBarbers = service ? barbers.filter((b) => b.serviceIds.includes(service.id)) : barbers;
  const lockedBarber = selection.barber && selection.barber !== ANY ? namedBarber : undefined;
  const visibleServices = lockedBarber ? services.filter((s) => lockedBarber.serviceIds.includes(s.id)) : services;

  const reachable = (id: StepId) => indexOf(id) <= indexOf(firstMissing);
  const jump = (id: StepId) => navigate(selection, id);

  return (
    <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_20rem] md:gap-12">
      <div className="min-w-0">
        <Progress current={step} reachable={reachable} onJump={jump} />

        <div ref={panelRef} className="mt-8">
          <h2 ref={headingRef} tabIndex={-1} className="text-display-sm outline-none">
            {TITLES[step]}
          </h2>
          {step === "time" && selection.date && (
            <p className="mt-2 text-navy-muted">
              {formatDateKey(selection.date)} · all times Eastern (ET)
            </p>
          )}

          <div className="mt-6">
            {step === "service" && (
              <StepService
                services={visibleServices}
                selected={selection.service}
                barberName={lockedBarber?.firstName ?? null}
                onShowAllBarbers={() => navigate({ ...selection, barber: null, date: null, time: null }, "service")}
                onPick={(id) => {
                  const keepBarber =
                    selection.barber === ANY || barbers.find((b) => b.id === selection.barber)?.serviceIds.includes(id);
                  const next = { service: id, barber: keepBarber ? selection.barber : null, date: null, time: null };
                  navigate(next, afterPick(next, "details"));
                }}
              />
            )}

            {step === "barber" && (
              <StepBarber
                barbers={eligibleBarbers}
                selected={selection.barber}
                onPick={(id) => navigate({ ...selection, barber: id, date: null, time: null }, "date")}
              />
            )}

            {step === "date" && (
              <StepDate
                data={days.data}
                loading={days.loading}
                error={days.error}
                selected={selection.date}
                onRetry={() => setNonce((n) => n + 1)}
                onPick={(date) => navigate({ ...selection, date, time: null }, "time")}
              />
            )}

            {step === "time" && selection.date && (
              <StepTime
                data={slots.data}
                loading={slots.loading}
                error={slots.error}
                date={selection.date}
                selected={selection.time}
                onRetry={() => setNonce((n) => n + 1)}
                onChangeDate={() => jump("date")}
                onPick={(time) => {
                  setConflict(null);
                  navigate({ ...selection, time }, "details");
                }}
              />
            )}

            {step === "details" && (
              <StepDetails
                contact={contact}
                onContactChange={(c) => {
                  setContact(c);
                  setServerErrors({});
                }}
                onSubmit={submit}
                submitting={submitting}
                serverErrors={serverErrors}
                conflict={conflict}
                formError={formError}
                onPickAlternative={(alt) => {
                  setConflict(null);
                  navigate({ ...selection, date: shopDateKey(Date.parse(alt.start)), time: alt.start }, "details");
                }}
              />
            )}
          </div>
        </div>
      </div>

      <Summary selection={selection} service={service} barber={lockedBarber} onEdit={jump} current={step} />
    </div>
  );
}
