"use client";

import { useActionState } from "react";
import { CircleCheck, UserX, XCircle } from "lucide-react";
import { assignVetAction, changeStatusAction } from "../actions";
import { Field, Input, Select } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { ConfirmButton } from "@/components/confirm-button";
import { initialActionState } from "@/lib/action-state";

type Next = "CONFIRMED" | "COMPLETED" | "CANCELLED" | "NO_SHOW";

const BUTTON: Record<Exclude<Next, "CANCELLED">, { text: string; variant: "primary" | "outline"; icon: typeof CircleCheck }> = {
  CONFIRMED: { text: "Confirm", variant: "primary", icon: CircleCheck },
  COMPLETED: { text: "Mark completed", variant: "primary", icon: CircleCheck },
  NO_SHOW: { text: "Mark no-show", variant: "outline", icon: UserX },
};

export function StatusControls({
  clinicId,
  appointmentId,
  allowed,
  petName,
}: {
  clinicId: string;
  appointmentId: string;
  allowed: Next[];
  petName: string;
}) {
  const [state, formAction] = useActionState(changeStatusAction.bind(null, clinicId), initialActionState);
  if (allowed.length === 0) return null;

  return (
    <div className="space-y-3">
      <FormMessage state={state} />
      <div className="flex flex-wrap items-center gap-2">
        {allowed
          .filter((s): s is Exclude<Next, "CANCELLED"> => s !== "CANCELLED")
          .map((s) => {
            const Icon = BUTTON[s].icon;
            return (
              <form key={s} action={formAction}>
                <input type="hidden" name="appointmentId" value={appointmentId} />
                <input type="hidden" name="status" value={s} />
                <SubmitButton variant={BUTTON[s].variant} pendingText="Updating…">
                  <Icon aria-hidden="true" />
                  {BUTTON[s].text}
                </SubmitButton>
              </form>
            );
          })}
        {allowed.includes("CANCELLED") && (
          <form action={formAction}>
            <input type="hidden" name="appointmentId" value={appointmentId} />
            <input type="hidden" name="status" value="CANCELLED" />
            <ConfirmButton
              label={
                <>
                  <XCircle aria-hidden="true" />
                  Cancel appointment
                </>
              }
              title={`Cancel ${petName}'s appointment?`}
              description="The owner is notified, and the time becomes free for other bookings. This cannot be undone."
              confirmLabel="Cancel appointment"
              cancelLabel="Keep appointment"
              pendingText="Cancelling…"
            >
              <Field label="Reason for the owner (optional)" htmlFor="reason">
                <Input id="reason" name="reason" maxLength={300} placeholder="For example: the vet is unavailable" />
              </Field>
            </ConfirmButton>
          </form>
        )}
      </div>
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
