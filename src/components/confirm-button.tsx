"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui";

type Variant = "primary" | "secondary" | "outline" | "danger" | "ghost";

/**
 * A button that asks for confirmation before submitting its form.
 *
 * It must be placed inside a <form>. The dialog is rendered inside the same
 * form, so the confirm button is an ordinary submit button: the form's server
 * action, hidden fields and any field placed in `children` are sent as usual.
 * The native <dialog> element provides the modal behaviour (focus stays in the
 * dialog, Esc closes it, the page behind cannot be used).
 */
export function ConfirmButton({
  label,
  title,
  description,
  confirmLabel,
  cancelLabel = "Keep it",
  variant = "outline",
  confirmVariant = "danger",
  size = "md",
  name,
  value,
  pendingText = "Saving…",
  children,
}: {
  /** Text of the button that opens the dialog. */
  label: ReactNode;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: Variant;
  confirmVariant?: Variant;
  size?: "sm" | "md";
  /** Optional name/value sent with the confirm button (like a normal submit button). */
  name?: string;
  value?: string;
  pendingText?: string;
  /** Extra fields shown in the dialog, e.g. an optional reason. */
  children?: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  return (
    <>
      <Button type="button" variant={variant} size={size} onClick={() => dialog.current?.showModal()}>
        {label}
      </Button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-desc`}
        className="confirm m-auto w-[min(28rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-ink shadow-xl"
      >
        <div className="space-y-4 p-6">
          <h2 id={`${id}-title`} className="text-base font-semibold">
            {title}
          </h2>
          <div id={`${id}-desc`} className="text-sm text-muted">
            {description}
          </div>
          {children}
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            {/* The safe choice gets focus first. */}
            <Button type="button" variant="outline" autoFocus onClick={() => dialog.current?.close()}>
              {cancelLabel}
            </Button>
            <ConfirmSubmit
              variant={confirmVariant}
              name={name}
              value={value}
              pendingText={pendingText}
              onDone={() => dialog.current?.close()}
            >
              {confirmLabel}
            </ConfirmSubmit>
          </div>
        </div>
      </dialog>
    </>
  );
}

function ConfirmSubmit({
  children,
  variant,
  name,
  value,
  pendingText,
  onDone,
}: {
  children: ReactNode;
  variant: Variant;
  name?: string;
  value?: string;
  pendingText: string;
  onDone: () => void;
}) {
  const { pending } = useFormStatus();
  const wasPending = useRef(false);

  // Close the dialog once the submission has finished.
  useEffect(() => {
    if (wasPending.current && !pending) onDone();
    wasPending.current = pending;
  }, [pending, onDone]);

  return (
    <Button type="submit" variant={variant} name={name} value={value} disabled={pending} aria-busy={pending}>
      {pending ? pendingText : children}
    </Button>
  );
}
