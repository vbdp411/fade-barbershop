import { z } from "zod";
import { bookingInput, createBooking } from "@/lib/booking/createBooking";
import { formatDate, formatTime } from "@/lib/format";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bookingInput.safeParse(body);
  if (!parsed.success) {
    const fields = z.flattenError(parsed.error).fieldErrors;
    return Response.json({ error: "invalid_input", fields }, { status: 422 });
  }

  const result = await createBooking(parsed.data);

  if (result.ok) {
    return Response.json({ token: result.token }, { status: 201 });
  }
  if (result.error === "slot_taken") {
    return Response.json(
      {
        error: "slot_taken",
        alternatives: result.alternatives.map((s) => ({
          start: new Date(s.start).toISOString(),
          label: formatTime(s.start),
          dateLabel: formatDate(s.start),
        })),
      },
      { status: 409 },
    );
  }
  return Response.json({ error: result.error }, { status: 400 });
}
