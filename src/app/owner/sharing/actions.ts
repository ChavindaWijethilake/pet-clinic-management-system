"use server";

import { revalidatePath } from "next/cache";
import { grantConsent, withdrawConsent } from "@/server/dal/consents";
import { fieldErrors, grantConsentSchema, withdrawConsentSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

export async function grantConsentAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = grantConsentSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = await grantConsent(parsed.data);
  if (!result.ok) return { message: result.message, values };
  revalidatePath("/owner/sharing");
  return { ok: true, message: "Sharing turned on. The clinic can now see the selected records." };
}

export async function withdrawConsentAction(formData: FormData): Promise<void> {
  const parsed = withdrawConsentSchema.safeParse(formValues(formData));
  if (!parsed.success) return;
  await withdrawConsent(parsed.data.consentId);
  revalidatePath("/owner/sharing");
}
