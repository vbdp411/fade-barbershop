import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { BARBERS } from "@/content/barbers";
import { SERVICES } from "@/content/services";

export const metadata: Metadata = {
  title: "Book a chair",
  description: "Pick a service, a barber and a time. Booking at FADE takes under a minute.",
  openGraph: { title: "Book a chair | FADE Barbershop" },
};

// Only what the client needs (no schedules: availability comes from the API).
const services = SERVICES.map(({ id, name, durationMin, priceUsd }) => ({ id, name, durationMin, priceUsd }));
const barbers = BARBERS.map(({ id, name, firstName, specialty, serviceIds, portrait }) => ({
  id,
  name,
  firstName,
  specialty,
  serviceIds,
  portrait,
}));

export default function BookPage() {
  return (
    <div className="container-page py-10 md:py-16">
      <p className="eyebrow text-pole-ink">Online booking · Pay at the shop</p>
      <h1 className="mt-3 text-display-md">Book a chair</h1>
      <div className="mt-8 md:mt-12">
        <Suspense fallback={<WizardFallback />}>
          <BookingWizard services={services} barbers={barbers} />
        </Suspense>
      </div>
    </div>
  );
}

function WizardFallback() {
  return (
    <div role="status" aria-label="Loading booking" className="space-y-4">
      <div className="h-3 w-full bg-chalk-deep" />
      <div className="h-10 w-2/3 bg-chalk-deep" />
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-20 bg-chalk-deep" />
        ))}
      </div>
    </div>
  );
}
