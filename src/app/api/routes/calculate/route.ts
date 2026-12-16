import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getPublicClinicById } from "@/server/dal/clinics";
import { calculateRoute } from "@/server/routing";

const bodySchema = z.object({
  from: z.object({ lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) }),
  clinicId: z.uuid(),
});

/** POST /api/routes/calculate: shortest road distance route to an active clinic. */
export async function POST(request: NextRequest) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request.",
        errors: parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message })),
      },
      { status: 400 },
    );
  }

  const clinic = await getPublicClinicById(parsed.data.clinicId);
  if (!clinic) return NextResponse.json({ success: false, message: "Clinic not found." }, { status: 404 });
  if (clinic.latitude == null || clinic.longitude == null) {
    return NextResponse.json({ success: false, message: "This clinic has no map location yet." }, { status: 422 });
  }

  const result = calculateRoute([parsed.data.from.lat, parsed.data.from.lon], [clinic.latitude, clinic.longitude]);
  if (!result.ok) return NextResponse.json({ success: false, message: result.message }, { status: 422 });

  return NextResponse.json({
    success: true,
    message: "Shortest road distance route calculated.",
    data: { coordinates: result.coordinates, distanceKm: result.distanceKm },
  });
}
