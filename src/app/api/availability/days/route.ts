import type { NextRequest } from "next/server";
import { AvailabilityError, getDays } from "@/lib/booking/availability";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const service = params.get("service") ?? "";
  const barber = params.get("barber") ?? "";
  try {
    const result = await getDays(service, barber, Date.now());
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof AvailabilityError) return Response.json({ error: err.code }, { status: 400 });
    throw err;
  }
}
