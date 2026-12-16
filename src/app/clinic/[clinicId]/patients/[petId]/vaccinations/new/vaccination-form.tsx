"use client";

import { useActionState } from "react";
import { saveVaccinationAction } from "../../actions";
import { ButtonLink, Field, Input, Textarea } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export function VaccinationForm({ clinicId, petId }: { clinicId: string; petId: string }) {
  const [state, formAction] = useActionState(saveVaccinationAction.bind(null, clinicId), initialActionState);
  const v = state.values ?? {};
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="petId" value={petId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Vaccine" htmlFor="vaccineName" error={state.errors?.vaccineName} required hint="For example: Rabies, DHPPi, Tricat.">
          <Input id="vaccineName" name="vaccineName" defaultValue={v.vaccineName} list="vaccine-suggestions" {...errorProps(state, "vaccineName")} />
          <datalist id="vaccine-suggestions">
            <option value="Rabies" />
            <option value="DHPPi" />
            <option value="Leptospirosis" />
            <option value="Tricat (FVRCP)" />
            <option value="Feline Leukaemia" />
          </datalist>
        </Field>
        <Field label="Date given" htmlFor="administeredOn" error={state.errors?.administeredOn} required>
          <Input id="administeredOn" name="administeredOn" type="date" max={today} defaultValue={v.administeredOn ?? today} {...errorProps(state, "administeredOn")} />
        </Field>
        <Field label="Dose" htmlFor="dosage" error={state.errors?.dosage}>
          <Input id="dosage" name="dosage" defaultValue={v.dosage} {...errorProps(state, "dosage")} />
        </Field>
        <Field label="Batch number" htmlFor="batchNumber" error={state.errors?.batchNumber}>
          <Input id="batchNumber" name="batchNumber" defaultValue={v.batchNumber} {...errorProps(state, "batchNumber")} />
        </Field>
        <Field label="Next due date" htmlFor="nextDueOn" error={state.errors?.nextDueOn} hint="Used for owner reminders.">
          <Input id="nextDueOn" name="nextDueOn" type="date" defaultValue={v.nextDueOn} {...errorProps(state, "nextDueOn")} />
        </Field>
      </div>
      <Field label="Notes" htmlFor="notes" error={state.errors?.notes}>
        <Textarea id="notes" name="notes" defaultValue={v.notes} {...errorProps(state, "notes")} />
      </Field>
      <div className="flex gap-3">
        <SubmitButton>Save vaccination</SubmitButton>
        <ButtonLink href={`/clinic/${clinicId}/patients/${petId}`} variant="outline">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
