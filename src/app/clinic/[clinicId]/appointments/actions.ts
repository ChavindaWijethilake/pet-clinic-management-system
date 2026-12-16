"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { assignVet, changeAppointmentStatus } from "@/server/dal/appointments";
import { statusChangeSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

export async function changeStatusAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = statusChangeSchema.safeParse(formValues(formData));
  if (!parsed.success) return { message: "Invalid request." };

  const result = await changeAppointmentStatus(clinicId, parsed.data.appointmentId, parsed.data.status, parsed.data.reason);
  if (!result.ok) return { message: result.message };
  revalidatePath(`/clinic/${clinicId}`, "layout");
  return { ok: true, message: "Appointment updated." };
}

const assignSchema = z.object({
  appointmentId: z.uuid(),
  vetId: z.union([z.uuid(), z.literal("")]),
});

export async function assignVetAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = assignSchema.safeParse(formValues(formData));
  if (!parsed.success) return { message: "Invalid request." };

  const result = await assignVet(clinicId, parsed.data.appointmentId, parsed.data.vetId || null);
  if (!result.ok) return { message: result.message };
  revalidatePath(`/clinic/${clinicId}/appointments/${parsed.data.appointmentId}`);
  return { ok: true, message: "Veterinarian assigned." };
}
