"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { loginAction } from "../actions";
import { Field, Input } from "@/components/ui";
import { FormMessage, SubmitButton, errorProps } from "@/components/form-bits";
import { initialActionState } from "@/lib/action-state";

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, formAction] = useActionState(loginAction, initialActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {notice && !state.message && <FormMessage state={{ message: notice }} />}
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next ?? ""} />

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

      <Field label="Password" htmlFor="password" error={state.errors?.password} required>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            className="pr-16"
            {...errorProps(state, "password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute inset-y-0 right-1.5 my-auto h-8 rounded-md px-2.5 text-xs font-medium text-brand-700 hover:bg-brand-50"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
      </Field>

      <SubmitButton className="w-full" pendingText="Logging in…">
        Log in
      </SubmitButton>

      <p className="text-center text-sm text-muted">
        New here?{" "}
        <Link href="/register" className="font-medium text-brand-700 hover:underline">
          Create a pet owner account
        </Link>
      </p>
    </form>
  );
}
