"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { ForbiddenError, addClinicStaff, setStaffStatus } from "@/server/dal/clinics";
import { fieldErrors, staffMemberSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

export async function addStaffAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = staffMemberSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values: { ...values, temporaryPassword: "" } };

  try {
    const result = await addClinicStaff(clinicId, parsed.data);
    if (!result.ok) return { message: result.message, values: { ...values, temporaryPassword: "" } };
    revalidatePath(`/clinic/${clinicId}/staff`);
    return {
      ok: true,
      message: result.createdAccount
        ? "Staff account created. Share the temporary password with them privately; they should change it after first login."
        : "Role added to the existing staff account.",
    };
  } catch (error) {
    if (error instanceof ForbiddenError) return { message: "You do not have permission to do this." };
    throw error;
  }
}

export async function setStaffStatusAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = z.object({ staffId: z.uuid(), status: z.enum(["ACTIVE", "INACTIVE"]) }).safeParse(formValues(formData));
  if (!parsed.success) return { message: "Invalid request." };
  const result = await setStaffStatus(clinicId, parsed.data.staffId, parsed.data.status);
  if (!result.ok) return { message: result.message };
  revalidatePath(`/clinic/${clinicId}/staff`);
  return { ok: true, message: parsed.data.status === "ACTIVE" ? "Staff member reactivated." : "Staff member deactivated." };
}
