"use client";

import { useActionState, useState } from "react";
import { cancelAction, rescheduleAction } from "../actions";
import { Button, Field, Textarea } from "@/components/ui";
import { FormMessage, SubmitButton } from "@/components/form-bits";
import { SlotPicker } from "@/components/slot-picker";
import { initialActionState } from "@/lib/action-state";

export function ManageAppointment({ appointmentId, clinicId }: { appointmentId: string; clinicId: string }) {
  const [mode, setMode] = useState<"none" | "reschedule" | "cancel">("none");
  const [rescheduleState, rescheduleFormAction] = useActionState(rescheduleAction, initialActionState);
  const [cancelState, cancelFormAction] = useActionState(cancelAction, initialActionState);

  if (cancelState.ok) return <FormMessage state={cancelState} />;

  return (
    <div className="space-y-4">
      <FormMessage state={rescheduleState} />
      {mode === "none" && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => setMode("reschedule")}>
            Reschedule
          </Button>
          <Button variant="danger" onClick={() => setMode("cancel")}>
            Cancel appointment
          </Button>
        </div>
      )}

      {mode === "reschedule" && !rescheduleState.ok && (
        <form action={rescheduleFormAction} className="space-y-4">
          <input type="hidden" name="appointmentId" value={appointmentId} />
          <SlotPicker clinicId={clinicId} excludeAppointmentId={appointmentId} error={rescheduleState.errors?.startsAt} />
          <div className="flex gap-2">
            <SubmitButton pendingText="Saving…">Confirm new time</SubmitButton>
            <Button type="button" variant="outline" onClick={() => setMode("none")}>
              Back
            </Button>
          </div>
        </form>
      )}

      {mode === "cancel" && (
        <form action={cancelFormAction} className="space-y-4">
          <FormMessage state={cancelState} />
          <input type="hidden" name="appointmentId" value={appointmentId} />
          <Field label="Reason (optional)" htmlFor="reason">
            <Textarea id="reason" name="reason" maxLength={300} />
          </Field>
          <div className="flex gap-2">
            <SubmitButton variant="danger" pendingText="Cancelling…">
              Yes, cancel it
            </SubmitButton>
            <Button type="button" variant="outline" onClick={() => setMode("none")}>
              Keep appointment
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
