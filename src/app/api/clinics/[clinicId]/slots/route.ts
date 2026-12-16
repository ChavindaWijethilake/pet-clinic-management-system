import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSession } from "@/server/auth";
import { getAvailableSlots } from "@/server/dal/appointments";

const query = z.object({
  date: z.iso.date(),
  exclude: z.uuid().optional(),
});

/** GET /api/clinics/:clinicId/slots?date=YYYY-MM-DD: free slots for signed-in users. */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/clinics/[clinicId]/slots">) {
  if (!(await getSession())) {
    return NextResponse.json({ success: false, message: "Please log in." }, { status: 401 });
  }
  const { clinicId } = await ctx.params;
  const parsed = query.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!z.uuid().safeParse(clinicId).success || !parsed.success) {
    return NextResponse.json({ success: false, message: "Invalid request." }, { status: 400 });
  }

  const slots = await getAvailableSlots(clinicId, parsed.data.date, parsed.data.exclude);
  return NextResponse.json({
    success: true,
    message: "OK",
    data: slots.map((s) => ({ startsAt: s.startsAt.toISOString(), endsAt: s.endsAt.toISOString() })),
  });
}
