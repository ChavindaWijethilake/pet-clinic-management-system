"use client";

import { useFormStatus } from "react-dom";
import { Alert, Button } from "@/components/ui";
import type { ActionState } from "@/lib/action-state";
import type { ComponentProps } from "react";

/** Submit button that disables itself while the form is being processed. */
export function SubmitButton({
  children,
  pendingText = "Saving…",
  ...props
}: ComponentProps<typeof Button> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending || props.disabled} aria-busy={pending} {...props}>
      {pending ? pendingText : children}
    </Button>
  );
}

/** Shows the action's general success or error message. */
export function FormMessage({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return <Alert tone={state.ok ? "success" : "danger"}>{state.message}</Alert>;
}

/** Accessibility attributes linking an input to its error message. */
export function errorProps(state: ActionState, name: string) {
  const error = state.errors?.[name];
  return error ? { "aria-invalid": true as const, "aria-describedby": `${name}-error` } : {};
}
