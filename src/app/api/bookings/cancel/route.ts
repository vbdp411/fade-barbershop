import { z } from "zod";
import { cancelByToken } from "@/lib/booking/manage";

const input = z.object({ token: z.string().min(1).max(64) });

export async function POST(request: Request) {
  const parsed = input.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "invalid_input" }, { status: 422 });

  const result = await cancelByToken(parsed.data.token);
  if (result.ok) return Response.json({ ok: true });
  return Response.json({ error: result.error }, { status: result.error === "not_found" ? 404 : 409 });
}
