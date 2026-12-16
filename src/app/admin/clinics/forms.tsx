"use client";

import { useActionState } from "react";
import { createClinicAction, updateClinicAction } from "./actions";
import { ButtonLink, Field, Input } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { ClinicFields, type ClinicFormValues } from "@/components/clinic-form";
import { initialActionState } from "@/lib/action-state";

export function CreateClinicForm() {
  const [state, formAction] = useActionState(createClinicAction, initialActionState);
  const v = state.values ?? {};
  return (
    <form action={formAction} className="space-y-6" noValidate>
      <FormMessage state={state} />
      <section>
        <h2 className="mb-3 font-semibold">Clinic details</h2>
        <ClinicFields state={state} defaults={{ appointmentSlotMinutes: "30", ...v }} />
      </section>
      <section>
        <h2 className="mb-1 font-semibold">First clinic administrator</h2>
        <p className="mb-3 text-sm text-muted">This person will manage the clinic&apos;s profile and staff.</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Full name" htmlFor="adminName" error={state.errors?.adminName} required>
            <Input id="adminName" name="adminName" defaultValue={v.adminName} {...errorProps(state, "adminName")} />
          </Field>
          <Field label="Work email" htmlFor="adminEmail" error={state.errors?.adminEmail} required>
            <Input id="adminEmail" name="adminEmail" type="email" defaultValue={v.adminEmail} {...errorProps(state, "adminEmail")} />
          </Field>
          <Field label="Temporary password" htmlFor="adminPassword" error={state.errors?.adminPassword} required>
            <Input id="adminPassword" name="adminPassword" type="password" autoComplete="new-password" {...errorProps(state, "adminPassword")} />
          </Field>
        </div>
      </section>
      <div className="flex gap-3">
        <SubmitButton pendingText="Registering…">Register clinic</SubmitButton>
        <ButtonLink href="/admin/clinics" variant="outline">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}

export function EditClinicForm({ clinicId, defaults }: { clinicId: string; defaults: ClinicFormValues }) {
  const [state, formAction] = useActionState(updateClinicAction.bind(null, clinicId), initialActionState);
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <ClinicFields state={state} defaults={defaults} />
      <SubmitButton>Save details</SubmitButton>
    </form>
  );
}
