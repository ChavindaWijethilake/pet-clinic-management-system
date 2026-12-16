"use client";

import { useActionState } from "react";
import { assignVetAction, changeStatusAction } from "../actions";
import { Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

type Next = "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";

const BUTTON: Record<Next, { text: string; variant: "primary" | "outline" | "danger" }> = {
  CONFIRMED: { text: "Confirm", variant: "primary" },
  COMPLETED: { text: "Mark completed", variant: "primary" },
  NO_SHOW: { text: "Mark no-show", variant: "outline" },
  CANCELLED: { text: "Cancel appointment", variant: "danger" },
};

export function StatusControls({
  clinicId,
  appointmentId,
  allowed,
}: {
  clinicId: string;
  appointmentId: string;
  allowed: Next[];
}) {
  const [state, formAction] = useActionState(changeStatusAction.bind(null, clinicId), initialActionState);
  if (allowed.length === 0) return null;

  return (
    <div className="space-y-3">
      <FormMessage state={state} />
      <div className="flex flex-wrap items-end gap-2">
        {allowed
          .filter((s) => s !== "CANCELLED")
          .map((s) => (
            <form key={s} action={formAction}>
              <input type="hidden" name="appointmentId" value={appointmentId} />
              <input type="hidden" name="status" value={s} />
              <SubmitButton variant={BUTTON[s].variant} pendingText="Updating…">
                {BUTTON[s].text}
              </SubmitButton>
            </form>
          ))}
      </div>
      {allowed.includes("CANCELLED") && (
        <form action={formAction} className="flex flex-wrap items-end gap-2">
          <input type="hidden" name="appointmentId" value={appointmentId} />
          <input type="hidden" name="status" value="CANCELLED" />
          <div className="min-w-60 flex-1">
            <Field label="Cancellation reason" htmlFor="reason">
              <Input id="reason" name="reason" maxLength={300} placeholder="Shown to the owner" />
            </Field>
          </div>
          <SubmitButton variant="danger" pendingText="Cancelling…">
            Cancel appointment
          </SubmitButton>
        </form>
      )}
    </div>
  );
}

export function AssignVetForm({
  clinicId,
  appointmentId,
  vets,
  currentVetId,
}: {
  clinicId: string;
  appointmentId: string;
  vets: { id: string; name: string }[];
  currentVetId: string | null;
}) {
  const [state, formAction] = useActionState(assignVetAction.bind(null, clinicId), initialActionState);
  return (
    <form action={formAction} className="space-y-2">
      <FormMessage state={state} />
      <input type="hidden" name="appointmentId" value={appointmentId} />
      <div className="flex items-end gap-2">
        <div className="flex-1">
          <Field label="Veterinarian" htmlFor="vetId">
            <Select id="vetId" name="vetId" defaultValue={currentVetId ?? ""}>
              <option value="">Unassigned</option>
              {vets.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <SubmitButton variant="outline">Assign</SubmitButton>
      </div>
    </form>
  );
}
