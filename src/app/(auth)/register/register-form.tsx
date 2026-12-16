"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { registerAction } from "../actions";
import { Field, Input } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialActionState);
  const [showPassword, setShowPassword] = useState(false);
  const passwordType = showPassword ? "text" : "password";

  return (
    <form action={formAction} className="space-y-4" noValidate>
      <FormMessage state={state} />

      <Field label="Full name" htmlFor="name" error={state.errors?.name} required>
        <Input id="name" name="name" autoComplete="name" defaultValue={state.values?.name} required {...errorProps(state, "name")} />
      </Field>

      <Field label="Email address" htmlFor="email" error={state.errors?.email} required>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={state.values?.email}
          required
          {...errorProps(state, "email")}
        />
      </Field>

      <Field
        label="Password"
        htmlFor="password"
        error={state.errors?.password}
        hint="At least 8 characters, including a letter and a number."
        required
      >
        <Input
          id="password"
          name="password"
          type={passwordType}
          autoComplete="new-password"
          required
          {...errorProps(state, "password")}
        />
      </Field>

      <Field label="Confirm password" htmlFor="confirmPassword" error={state.errors?.confirmPassword} required>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type={passwordType}
          autoComplete="new-password"
          required
          {...errorProps(state, "confirmPassword")}
        />
      </Field>

      <label className="flex min-h-8 items-center gap-2 text-sm text-muted">
        <input type="checkbox" className="size-4 accent-brand-600" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
        Show passwords
      </label>

      <SubmitButton className="w-full" pendingText="Creating account…">
        Create account
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        Already registered?{" "}
        <Link href="/login" className="font-medium text-brand-700 hover:underline">
          Log in
        </Link>
      </p>
    </form>
  );
}
