"use client";

import { useActionState } from "react";
import { saveConsultationAction } from "../../actions";
import { ButtonLink, Field, FieldGroup, Input, Textarea } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export type ConsultationDefaults = Partial<
  Record<
    | "presentingComplaint"
    | "observations"
    | "assessment"
    | "treatment"
    | "medicationNotes"
    | "followUpNotes"
    | "weightKg"
    | "temperatureC",
    string
  >
>;

export function ConsultationForm({
  clinicId,
  petId,
  appointmentId,
  consultationId,
  defaults = {},
}: {
  clinicId: string;
  petId: string;
  appointmentId?: string;
  consultationId?: string;
  defaults?: ConsultationDefaults;
}) {
  const [state, formAction] = useActionState(
    saveConsultationAction.bind(null, clinicId, consultationId ?? null),
    initialActionState,
  );
  const v = { ...defaults, ...state.values } as ConsultationDefaults;

  const area = (name: keyof ConsultationDefaults, title: string, required = false, hint?: string) => (
    <Field label={title} htmlFor={name} error={state.errors?.[name]} required={required} hint={hint}>
      <Textarea id={name} name={name} defaultValue={v[name]} rows={required ? 2 : 3} {...errorProps(state, name)} />
    </Field>
  );

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="petId" value={petId} />
      <input type="hidden" name="appointmentId" value={appointmentId ?? ""} />

      {/* Grouped as Subjective / Objective / Assessment / Plan. Field names are unchanged. */}
      <FieldGroup legend="Subjective" description="Why the patient was brought in, in the owner's words.">
        {area("presentingComplaint", "Presenting complaint / reason", true)}
      </FieldGroup>

      <FieldGroup legend="Objective" description="What was measured and observed during the examination.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Weight (kg)" htmlFor="weightKg" error={state.errors?.weightKg}>
            <Input id="weightKg" name="weightKg" type="number" step="0.1" min="0" defaultValue={v.weightKg} {...errorProps(state, "weightKg")} />
          </Field>
          <Field label="Temperature (°C)" htmlFor="temperatureC" error={state.errors?.temperatureC}>
            <Input id="temperatureC" name="temperatureC" type="number" step="0.1" defaultValue={v.temperatureC} {...errorProps(state, "temperatureC")} />
          </Field>
        </div>
        {area("observations", "Clinical observations")}
      </FieldGroup>

      <FieldGroup legend="Assessment">{area("assessment", "Assessment / diagnosis")}</FieldGroup>

      <FieldGroup legend="Plan">
        {area("treatment", "Treatment given")}
        {area("medicationNotes", "Medication notes")}
        {area("followUpNotes", "Follow-up instructions", false, "Visible to the owner.")}
      </FieldGroup>

      <div className="flex gap-3 border-t border-line pt-5">
        <SubmitButton>{consultationId ? "Save changes" : "Save consultation"}</SubmitButton>
        <ButtonLink href={`/clinic/${clinicId}/patients/${petId}`} variant="outline">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
