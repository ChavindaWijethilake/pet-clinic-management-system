"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createConsultation, createVaccination, updateConsultation } from "@/server/dal/health-records";
import { consultationSchema, fieldErrors, vaccinationSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

export async function saveConsultationAction(
  clinicId: string,
  consultationId: string | null,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = consultationSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = consultationId
    ? await updateConsultation(clinicId, consultationId, parsed.data)
    : await createConsultation(clinicId, parsed.data);
  if (!result.ok) return { message: result.message, values };

  const path = `/clinic/${clinicId}/patients/${parsed.data.petId}`;
  revalidatePath(path);
  redirect(path);
}

export async function saveVaccinationAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = vaccinationSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = await createVaccination(clinicId, parsed.data);
  if (!result.ok) return { message: result.message, values };

  const path = `/clinic/${clinicId}/patients/${parsed.data.petId}`;
  revalidatePath(path);
  redirect(path);
}
