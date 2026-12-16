"use client";

import { useActionState } from "react";
import { addStaffAction, setStaffStatusAction } from "./actions";
import { Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export function AddStaffForm({ clinicId }: { clinicId: string }) {
  const [state, formAction] = useActionState(addStaffAction.bind(null, clinicId), initialActionState);
  const v = state.values ?? {};
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="name" error={state.errors?.name} required>
          <Input id="name" name="name" defaultValue={v.name} {...errorProps(state, "name")} />
        </Field>
        <Field label="Work email" htmlFor="email" error={state.errors?.email} required>
          <Input id="email" name="email" type="email" defaultValue={v.email} {...errorProps(state, "email")} />
        </Field>
        <Field label="Role" htmlFor="role" error={state.errors?.role} required>
          <Select id="role" name="role" defaultValue={v.role ?? "VET"}>
            <option value="VET">Veterinarian</option>
            <option value="ASSISTANT">Assistant / receptionist</option>
            <option value="CLINIC_ADMIN">Clinic administrator</option>
          </Select>
        </Field>
        <Field
          label="Temporary password"
          htmlFor="temporaryPassword"
          error={state.errors?.temporaryPassword}
          hint="Only used if this email has no account yet. At least 8 characters with a letter and a number."
          required
        >
          <Input id="temporaryPassword" name="temporaryPassword" type="password" autoComplete="new-password" {...errorProps(state, "temporaryPassword")} />
        </Field>
      </div>
      <SubmitButton>Add staff member</SubmitButton>
    </form>
  );
}

export function StaffStatusButton({ clinicId, staffId, active }: { clinicId: string; staffId: string; active: boolean }) {
  const [state, formAction] = useActionState(setStaffStatusAction.bind(null, clinicId), initialActionState);
  return (
    <form action={formAction} className="flex flex-col items-end gap-1">
      <input type="hidden" name="staffId" value={staffId} />
      <input type="hidden" name="status" value={active ? "INACTIVE" : "ACTIVE"} />
      <SubmitButton variant={active ? "ghost" : "outline"} className="text-xs" pendingText="…">
        {active ? "Deactivate" : "Reactivate"}
      </SubmitButton>
      {state.message && !state.ok && <span className="text-xs text-danger">{state.message}</span>}
    </form>
  );
}
