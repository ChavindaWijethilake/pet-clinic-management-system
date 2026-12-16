import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { sendVaccinationReminders } from "@/server/reminders";

function authorised(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * GET /api/cron/vaccination-reminders
 * Called once a day by a scheduler with `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(request: NextRequest) {
  if (!authorised(request)) {
    return NextResponse.json({ success: false, message: "Unauthorised." }, { status: 401 });
  }
  const result = await sendVaccinationReminders();
  return NextResponse.json({ success: true, message: "Reminders processed.", data: result });
}
