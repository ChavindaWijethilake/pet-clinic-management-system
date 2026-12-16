"use client";

import { Field, Input, Textarea } from "@/components/ui";
import { errorProps } from "@/components/form-bits";
import type { ActionState } from "@/lib/action-state";

export type ClinicFormValues = Partial<
  Record<
    "name" | "description" | "addressLine" | "city" | "phoneNumber" | "email" | "latitude" | "longitude" | "appointmentSlotMinutes",
    string
  >
>;

/** Clinic detail fields, shared by the platform admin and clinic admin forms. */
export function ClinicFields({ state, defaults = {} }: { state: ActionState; defaults?: ClinicFormValues }) {
  const v = { ...defaults, ...state.values } as ClinicFormValues;
  const e = state.errors ?? {};
  const text = (name: keyof ClinicFormValues, label: string, required = false, type = "text", hint?: string) => (
    <Field label={label} htmlFor={name} error={e[name]} required={required} hint={hint}>
      <Input id={name} name={name} type={type} defaultValue={v[name]} step={type === "number" ? "any" : undefined} {...errorProps(state, name)} />
    </Field>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {text("name", "Clinic name", true)}
        {text("city", "City / area", true, "text", "For example: Kandy or Katugastota.")}
        <div className="sm:col-span-2">{text("addressLine", "Address", true)}</div>
        {text("phoneNumber", "Phone", false, "tel")}
        {text("email", "Email", false, "email")}
        {text("latitude", "Latitude", false, "number", "Used for the clinic map. Example: 7.2906")}
        {text("longitude", "Longitude", false, "number", "Example: 80.6337")}
        {text("appointmentSlotMinutes", "Appointment length (minutes)", true, "number")}
      </div>
      <Field label="Description" htmlFor="description" error={e.description}>
        <Textarea id="description" name="description" defaultValue={v.description} {...errorProps(state, "description")} />
      </Field>
    </div>
  );
}
