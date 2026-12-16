"use client";

import { useActionState } from "react";
import { addServiceAction, updateHoursAction, updateProfileAction } from "./actions";
import { Field, Input } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { ClinicFields, type ClinicFormValues } from "@/components/clinic-form";
import { initialActionState } from "@/lib/action-state";

export function ProfileForm({ clinicId, defaults }: { clinicId: string; defaults: ClinicFormValues }) {
  const [state, formAction] = useActionState(updateProfileAction.bind(null, clinicId), initialActionState);
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <ClinicFields state={state} defaults={defaults} />
      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function HoursForm({
  clinicId,
  hours,
}: {
  clinicId: string;
  hours: { dayOfWeek: number; opensAt: string; closesAt: string }[];
}) {
  const [state, formAction] = useActionState(updateHoursAction.bind(null, clinicId), initialActionState);
  return (
    <form action={formAction} className="space-y-3">
      <FormMessage state={state} />
      {DAYS.map((day, i) => {
        const h = hours.find((x) => x.dayOfWeek === i);
        return (
          <div key={day} className="grid grid-cols-[7rem_auto_1fr_1fr] items-center gap-3 text-sm">
            <span className="font-medium">{day}</span>
            <label className="flex items-center gap-1">
              <input type="checkbox" name={`open-${i}`} defaultChecked={Boolean(h)} /> Open
            </label>
            <label className="sr-only" htmlFor={`opensAt-${i}`}>
              {day} opens at
            </label>
            <Input id={`opensAt-${i}`} name={`opensAt-${i}`} type="time" defaultValue={h?.opensAt ?? "09:00"} />
            <label className="sr-only" htmlFor={`closesAt-${i}`}>
              {day} closes at
            </label>
            <Input id={`closesAt-${i}`} name={`closesAt-${i}`} type="time" defaultValue={h?.closesAt ?? "17:00"} />
          </div>
        );
      })}
      <SubmitButton>Save hours</SubmitButton>
    </form>
  );
}

export function AddServiceForm({ clinicId }: { clinicId: string }) {
  const [state, formAction] = useActionState(addServiceAction.bind(null, clinicId), initialActionState);
  return (
    <form action={formAction} className="space-y-3" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Service name" htmlFor="service-name" error={state.errors?.name} required>
          <Input id="service-name" name="name" {...errorProps(state, "name")} />
        </Field>
        <Field label="Short description" htmlFor="service-description" error={state.errors?.description}>
          <Input id="service-description" name="description" />
        </Field>
      </div>
      <SubmitButton variant="outline">Add service</SubmitButton>
    </form>
  );
}
