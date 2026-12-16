"use client";

import { useActionState } from "react";
import { savePetAction } from "./actions";
import { ButtonLink, Field, FieldGroup, Input, Select, Textarea } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export interface PetFormValues {
  name?: string;
  species?: string;
  breed?: string;
  dateOfBirth?: string;
  sex?: string;
  colour?: string;
  weightKg?: string;
  microchipNumber?: string;
  notes?: string;
}

export function PetForm({ petId, defaults = {} }: { petId?: string; defaults?: PetFormValues }) {
  const [state, formAction] = useActionState(savePetAction.bind(null, petId ?? null), initialActionState);
  const v = { ...defaults, ...state.values } as PetFormValues;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <FormMessage state={state} />

      <FieldGroup legend="About your pet">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" error={state.errors?.name} required>
            <Input id="name" name="name" defaultValue={v.name} required {...errorProps(state, "name")} />
          </Field>
          <Field label="Species" htmlFor="species" error={state.errors?.species} required>
            <Select id="species" name="species" defaultValue={v.species ?? ""} required {...errorProps(state, "species")}>
              <option value="" disabled>
                Choose…
              </option>
              <option value="DOG">Dog</option>
              <option value="CAT">Cat</option>
              <option value="BIRD">Bird</option>
              <option value="RABBIT">Rabbit</option>
              <option value="OTHER">Other</option>
            </Select>
          </Field>
          <Field label="Breed" htmlFor="breed" error={state.errors?.breed}>
            <Input id="breed" name="breed" defaultValue={v.breed} {...errorProps(state, "breed")} />
          </Field>
          <Field label="Sex" htmlFor="sex" error={state.errors?.sex}>
            <Select id="sex" name="sex" defaultValue={v.sex ?? "UNKNOWN"}>
              <option value="UNKNOWN">Unknown</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </Select>
          </Field>
          <Field label="Date of birth" htmlFor="dateOfBirth" error={state.errors?.dateOfBirth} hint="Approximate is fine.">
            <Input id="dateOfBirth" name="dateOfBirth" type="date" max={today} defaultValue={v.dateOfBirth} {...errorProps(state, "dateOfBirth")} />
          </Field>
        </div>
      </FieldGroup>

      <FieldGroup legend="Identification and health" description="Optional, but useful to the clinic and for dog registration.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Colour / markings" htmlFor="colour" error={state.errors?.colour}>
            <Input id="colour" name="colour" defaultValue={v.colour} {...errorProps(state, "colour")} />
          </Field>
          <Field label="Weight (kg)" htmlFor="weightKg" error={state.errors?.weightKg}>
            <Input id="weightKg" name="weightKg" type="number" step="0.1" min="0" defaultValue={v.weightKg} {...errorProps(state, "weightKg")} />
          </Field>
          <Field label="Microchip number" htmlFor="microchipNumber" error={state.errors?.microchipNumber}>
            <Input id="microchipNumber" name="microchipNumber" defaultValue={v.microchipNumber} {...errorProps(state, "microchipNumber")} />
          </Field>
        </div>

        <Field label="Notes" htmlFor="notes" error={state.errors?.notes} hint="Allergies, temperament or anything the clinic should know.">
          <Textarea id="notes" name="notes" defaultValue={v.notes} {...errorProps(state, "notes")} />
        </Field>
      </FieldGroup>

      <div className="flex gap-3 border-t border-line pt-5">
        <SubmitButton>{petId ? "Save changes" : "Add pet"}</SubmitButton>
        <ButtonLink href={petId ? `/owner/pets/${petId}` : "/owner/pets"} variant="outline">
          Cancel
        </ButtonLink>
      </div>
    </form>
  );
}
