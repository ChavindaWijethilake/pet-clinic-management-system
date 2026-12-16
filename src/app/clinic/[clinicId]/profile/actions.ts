"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  ForbiddenError,
  addClinicService,
  replaceOpeningHours,
  setClinicServiceActive,
  updateClinicProfile,
} from "@/server/dal/clinics";
import { clinicSchema, clinicServiceSchema, fieldErrors, openingHoursSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

async function guarded(fn: () => Promise<ActionState>): Promise<ActionState> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof ForbiddenError) return { message: "You do not have permission to do this." };
    throw error;
  }
}

export async function updateProfileAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = clinicSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  return guarded(async () => {
    await updateClinicProfile(clinicId, parsed.data);
    revalidatePath(`/clinic/${clinicId}`, "layout");
    return { ok: true, message: "Clinic profile saved." };
  });
}

export async function updateHoursAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const hours = [];
  for (let day = 0; day < 7; day++) {
    if (formData.get(`open-${day}`) !== "on") continue;
    hours.push({ dayOfWeek: day, opensAt: String(formData.get(`opensAt-${day}`)), closesAt: String(formData.get(`closesAt-${day}`)) });
  }
  const parsed = openingHoursSchema.safeParse(hours);
  if (!parsed.success) return { message: parsed.error.issues[0]?.message ?? "Check the opening hours." };
  return guarded(async () => {
    await replaceOpeningHours(clinicId, parsed.data);
    revalidatePath(`/clinic/${clinicId}/profile`);
    return { ok: true, message: "Opening hours saved." };
  });
}

export async function addServiceAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = clinicServiceSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  return guarded(async () => {
    await addClinicService(clinicId, parsed.data);
    revalidatePath(`/clinic/${clinicId}/profile`);
    return { ok: true, message: "Service added." };
  });
}

export async function toggleServiceAction(clinicId: string, formData: FormData): Promise<void> {
  const parsed = z.object({ serviceId: z.uuid(), isActive: z.enum(["true", "false"]) }).safeParse(formValues(formData));
  if (!parsed.success) return;
  await setClinicServiceActive(clinicId, parsed.data.serviceId, parsed.data.isActive === "true");
  revalidatePath(`/clinic/${clinicId}/profile`);
}
