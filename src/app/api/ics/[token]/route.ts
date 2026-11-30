import type { NextRequest } from "next/server";
import { buildIcs } from "@/lib/booking/ics";
import { getBookingByToken } from "@/lib/booking/manage";

export async function GET(request: NextRequest, ctx: RouteContext<"/api/ics/[token]">) {
  const { token } = await ctx.params;
  const view = await getBookingByToken(token);
  if (!view || view.booking.status !== "confirmed") {
    return new Response("Booking not found", { status: 404 });
  }

  const manageUrl = new URL(`/booking/${token}`, request.nextUrl.origin).toString();
  return new Response(buildIcs(view, manageUrl), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="fade-booking.ics"',
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
