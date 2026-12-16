"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClinicWithAdmin, setClinicStatus, updateClinicProfile } from "@/server/dal/clinics";
import { clinicSchema, fieldErrors, passwordSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

const firstAdminSchema = z.object({
  adminName: z.string().trim().min(1, "Administrator name is required").max(100),
  adminEmail: z.email("Enter a valid email address").trim().toLowerCase(),
  adminPassword: passwordSchema,
});

export async function createClinicAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const clinic = clinicSchema.safeParse(values);
  const admin = firstAdminSchema.safeParse(values);
  if (!clinic.success || !admin.success) {
    return {
      errors: { ...(clinic.success ? {} : fieldErrors(clinic.error)), ...(admin.success ? {} : fieldErrors(admin.error)) },
      values: { ...values, adminPassword: "" },
    };
  }

  const created = await createClinicWithAdmin(clinic.data, {
    name: admin.data.adminName,
    email: admin.data.adminEmail,
    temporaryPassword: admin.data.adminPassword,
  });
  if (!created.ok) return { errors: { [created.field]: created.message }, values: { ...values, adminPassword: "" } };
  revalidatePath("/admin/clinics");
  redirect(`/admin/clinics/${created.id}?created=1`);
}

export async function updateClinicAction(clinicId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = clinicSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };
  await updateClinicProfile(clinicId, parsed.data);
  revalidatePath(`/admin/clinics/${clinicId}`);
  return { ok: true, message: "Clinic details saved." };
}

export async function setClinicStatusAction(clinicId: string, formData: FormData): Promise<void> {
  const parsed = z.enum(["PENDING", "ACTIVE", "SUSPENDED"]).safeParse(formData.get("status"));
  if (!parsed.success) return;
  await setClinicStatus(clinicId, parsed.data);
  revalidatePath(`/admin/clinics/${clinicId}`);
  revalidatePath("/admin/clinics");
}
