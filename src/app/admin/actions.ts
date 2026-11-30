"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { BARBERS } from "@/content/barbers";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/admin/auth";
import { getRepository } from "@/lib/data";
import { formatTime } from "@/lib/format";
import { notifyBookingSafely } from "@/lib/notify";
import { addDays, isDateKey, shopDateKey, shopTimeToUtc } from "@/lib/time";

/* Every action re-checks the session: Server Actions are plain POST endpoints. */

export type LoginState = { error: string | null };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 400)); // slows down guessing a little
    return { error: "Wrong password." };
  }
  await startSession();
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

export async function cancelBookingAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const cancelled = await getRepository().cancelBooking(id);
  if (cancelled) notifyBookingSafely("cancelled", cancelled);
  refresh();
}

/* ---------- Time off ---------- */

export type TimeOffState =
  | { status: "idle" }
  | { status: "ok"; message: string }
  | { status: "error"; message: string; conflicts?: { id: string; label: string; href: string }[] };

const minute = z.coerce.number().int().min(0).max(24 * 60).multipleOf(15);

const timeOffSchema = z
  .object({
    barberId: z.enum(BARBERS.map((b) => b.id) as [string, ...string[]]),
    date: z.string().refine(isDateKey, "Pick a date."),
    allDay: z.literal("on").optional(),
    fromMin: minute.optional(),
    toMin: minute.optional(),
    note: z.string().trim().max(120).default(""),
  })
  .refine((v) => v.allDay || (v.fromMin !== undefined && v.toMin !== undefined && v.fromMin < v.toMin), {
    message: "End time must be after start time.",
  });

export async function addTimeOffAction(_prev: TimeOffState, formData: FormData): Promise<TimeOffState> {
  await requireAdmin();
  const parsed = timeOffSchema.safeParse({
    barberId: formData.get("barberId"),
    date: formData.get("date"),
    allDay: formData.get("allDay") ?? undefined,
    fromMin: formData.get("fromMin") || undefined,
    toMin: formData.get("toMin") || undefined,
    note: formData.get("note") ?? "",
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the form." };
  }
  const v = parsed.data;
  if (v.date < shopDateKey(Date.now())) return { status: "error", message: "That day is already in the past." };

  const start = v.allDay ? shopTimeToUtc(v.date, 0) : shopTimeToUtc(v.date, v.fromMin!);
  const end = v.allDay ? shopTimeToUtc(addDays(v.date, 1), 0) : shopTimeToUtc(v.date, v.toMin!);

  const result = await getRepository().addTimeOff({
    barberId: v.barberId,
    start,
    end,
    kind: v.allDay ? "day_off" : "break",
    note: v.note,
  });

  if (!result.ok) {
    return {
      status: "error",
      message: "There are bookings in that time. Cancel or move them first.",
      conflicts: result.bookings.map((b) => ({
        id: b.id,
        label: `${formatTime(b.start)} – ${formatTime(b.end)} · ${b.customerName}`,
        href: `/admin?date=${v.date}&booking=${b.id}`,
      })),
    };
  }
  refresh();
  return { status: "ok", message: v.allDay ? "Day off added." : "Time off added." };
}

export async function deleteTimeOffAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await getRepository().deleteTimeOff(String(formData.get("id") ?? ""));
  refresh();
}
