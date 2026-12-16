"use client";

import { useActionState, useState } from "react";
import { bookAction } from "../actions";
import { ButtonLink, Field, FieldGroup, Select, Textarea } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { SlotPicker } from "@/components/slot-picker";
import { initialActionState } from "@/lib/action-state";

export function BookingForm({
  pets,
  clinics,
  defaultPetId,
  defaultClinicId,
}: {
  pets: { id: string; name: string }[];
  clinics: { id: string; name: string; city: string }[];
  defaultPetId?: string;
  defaultClinicId?: string;
}) {
  const [state, formAction] = useActionState(bookAction, initialActionState);
  const [clinicId, setClinicId] = useState(state.values?.clinicId ?? defaultClinicId ?? "");

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />

      <FieldGroup step={1} legend="Pet and clinic">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Pet" htmlFor="petId" error={state.errors?.petId} required>
            <Select id="petId" name="petId" defaultValue={state.values?.petId ?? defaultPetId ?? ""} {...errorProps(state, "petId")}>
              <option value="" disabled>
                Choose a pet…
              </option>
              {pets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Clinic" htmlFor="clinicId" error={state.errors?.clinicId} required>
            <Select
              id="clinicId"
              name="clinicId"
              value={clinicId}
              onChange={(e) => setClinicId(e.target.value)}
              {...errorProps(state, "clinicId")}
            >
              <option value="" disabled>
                Choose a clinic…
              </option>
              {clinics.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </Select>
          </Field>
        </div>
      </FieldGroup>

      <FieldGroup step={2} legend="Date and time" description="Only free times within the clinic's opening hours are shown.">
        <SlotPicker clinicId={clinicId} error={state.errors?.startsAt} />
      </FieldGroup>

      <FieldGroup step={3} legend="What the visit is for">
        <Field label="Reason for visit" htmlFor="reason" error={state.errors?.reason} required hint="For example: annual vaccination, limping, skin irritation.">
          <Textarea id="reason" name="reason" defaultValue={state.values?.reason} maxLength={300} {...errorProps(state, "reason")} />
        </Field>
      </FieldGroup>

      <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center">
        <SubmitButton pendingText="Booking…">Request appointment</SubmitButton>
        <ButtonLink href="/owner/appointments" variant="outline">
          Cancel
        </ButtonLink>
        <p className="text-xs text-muted sm:ml-2">The clinic will confirm your request. You will get a notification.</p>
      </div>
    </form>
  );
}
