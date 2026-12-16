"use client";

import { useActionState } from "react";
import { grantConsentAction } from "./actions";
import { Alert, Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export function GrantConsentForm({
  pets,
  clinics,
  defaultPetId,
  minExpiry,
}: {
  pets: { id: string; name: string }[];
  clinics: { id: string; name: string; city: string }[];
  defaultPetId?: string;
  minExpiry: string;
}) {
  const [state, formAction] = useActionState(grantConsentAction, initialActionState);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />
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
        <Field label="Clinic to share with" htmlFor="clinicId" error={state.errors?.clinicId} required>
          <Select id="clinicId" name="clinicId" defaultValue={state.values?.clinicId ?? ""} {...errorProps(state, "clinicId")}>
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
        <Field label="What to share" htmlFor="scope" error={state.errors?.scope}>
          <Select id="scope" name="scope" defaultValue={state.values?.scope ?? "FULL_HISTORY"}>
            <option value="FULL_HISTORY">Full health history (consultations and vaccinations)</option>
            <option value="VACCINATIONS_ONLY">Vaccinations only</option>
          </Select>
        </Field>
        <Field label="Share until (optional)" htmlFor="expiresOn" error={state.errors?.expiresOn} hint="Leave empty to share until you withdraw it.">
          <Input id="expiresOn" name="expiresOn" type="date" min={minExpiry} defaultValue={state.values?.expiresOn} {...errorProps(state, "expiresOn")} />
        </Field>
      </div>
      <Alert>
        Veterinarians at the clinic you choose will be able to read the selected records written by other clinics.
        Every view is logged, and you can withdraw sharing at any time.
      </Alert>
      <SubmitButton pendingText="Saving…">Share records</SubmitButton>
    </form>
  );
}
