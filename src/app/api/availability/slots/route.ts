import type { NextRequest } from "next/server";
import { AvailabilityError, getSlots } from "@/lib/booking/availability";
import { formatTime } from "@/lib/format";
import { isDateKey } from "@/lib/time";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const service = params.get("service") ?? "";
  const barber = params.get("barber") ?? "";
  const date = params.get("date");
  if (!isDateKey(date)) return Response.json({ error: "invalid_date" }, { status: 400 });

  try {
    const slots = await getSlots(service, barber, date, Date.now());
    return Response.json(
      // Barber ids stay server-side; "Any available" assigns someone at booking time.
      { date, slots: slots.map((s) => ({ start: new Date(s.start).toISOString(), label: formatTime(s.start) })) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    if (err instanceof AvailabilityError) return Response.json({ error: err.code }, { status: 400 });
    throw err;
  }
}
