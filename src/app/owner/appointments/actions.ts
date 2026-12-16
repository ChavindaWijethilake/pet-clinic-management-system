"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  bookAppointment,
  cancelMyAppointment,
  rescheduleMyAppointment,
} from "@/server/dal/appointments";
import { bookAppointmentSchema, cancelSchema, fieldErrors, rescheduleSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

export async function bookAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = bookAppointmentSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = await bookAppointment(parsed.data);
  if (!result.ok) {
    return result.field ? { errors: { [result.field]: result.message }, values } : { message: result.message, values };
  }
  revalidatePath("/owner");
  redirect(`/owner/appointments/${result.appointmentId}?booked=1`);
}

export async function rescheduleAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = rescheduleSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  const result = await rescheduleMyAppointment(parsed.data.appointmentId, parsed.data.startsAt);
  if (!result.ok) {
    return result.field ? { errors: { [result.field]: result.message } } : { message: result.message };
  }
  revalidatePath(`/owner/appointments/${parsed.data.appointmentId}`);
  return { ok: true, message: "Appointment rescheduled. The clinic will confirm the new time." };
}

export async function cancelAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = cancelSchema.safeParse(formValues(formData));
  if (!parsed.success) return { message: "Invalid request." };

  const result = await cancelMyAppointment(parsed.data.appointmentId, parsed.data.reason);
  if (!result.ok) return { message: result.message };
  revalidatePath(`/owner/appointments/${parsed.data.appointmentId}`);
  revalidatePath("/owner");
  return { ok: true, message: "Appointment cancelled." };
}
