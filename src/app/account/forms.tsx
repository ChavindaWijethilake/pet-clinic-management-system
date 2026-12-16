"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction } from "./actions";
import { Field, Input } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export function ProfileForm({ name, email, phoneNumber }: { name: string; email: string; phoneNumber: string | null }) {
  const [state, formAction] = useActionState(updateProfileAction, initialActionState);
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <Field label="Full name" htmlFor="name" error={state.errors?.name} required>
        <Input id="name" name="name" defaultValue={state.values?.name ?? name} {...errorProps(state, "name")} />
      </Field>
      <Field label="Email address" htmlFor="email" hint="Contact the platform administrator to change your email.">
        <Input id="email" value={email} disabled readOnly />
      </Field>
      <Field label="Phone number" htmlFor="phoneNumber" error={state.errors?.phoneNumber}>
        <Input
          id="phoneNumber"
          name="phoneNumber"
          type="tel"
          defaultValue={state.values?.phoneNumber ?? phoneNumber ?? ""}
          {...errorProps(state, "phoneNumber")}
        />
      </Field>
      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}

export function PasswordForm() {
  const [state, formAction] = useActionState(changePasswordAction, initialActionState);
  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />
      <Field label="Current password" htmlFor="currentPassword" error={state.errors?.currentPassword} required>
        <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" {...errorProps(state, "currentPassword")} />
      </Field>
      <Field label="New password" htmlFor="newPassword" error={state.errors?.newPassword} hint="At least 8 characters, with a letter and a number." required>
        <Input id="newPassword" name="newPassword" type="password" autoComplete="new-password" {...errorProps(state, "newPassword")} />
      </Field>
      <Field label="Confirm new password" htmlFor="confirmPassword" error={state.errors?.confirmPassword} required>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" {...errorProps(state, "confirmPassword")} />
      </Field>
      <SubmitButton>Change password</SubmitButton>
    </form>
  );
}
