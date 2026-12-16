"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth, findAccountStatusByEmail } from "@/server/auth";
import { audit } from "@/server/audit";
import { fieldErrors, loginSchema, registerSchema } from "@/lib/validation";
import { formValues, safeRedirectPath, type ActionState } from "@/lib/action-state";

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: { name: values.name, email: values.email } };
  }

  const { name, email, password } = parsed.data;
  try {
    const result = await auth.api.signUpEmail({
      body: { name, email, password },
      headers: await headers(),
    });
    await audit({
      actorId: result.user.id,
      action: "USER_REGISTERED",
      entityType: "User",
      entityId: result.user.id,
    });
  } catch (error) {
    if (error instanceof APIError && error.body?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
      return {
        errors: { email: "An account with this email address already exists" },
        values: { name, email },
      };
    }
    console.error("Registration failed", error);
    return { message: "Registration could not be completed. Please try again.", values: { name, email } };
  }

  redirect("/dashboard");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { errors: fieldErrors(parsed.error), values: { email: values.email } };
  }
  const { email, password } = parsed.data;
  const existing = await findAccountStatusByEmail(email);

  try {
    const result = await auth.api.signInEmail({ body: { email, password }, headers: await headers() });
    await audit({ actorId: result.user.id, action: "AUTH_LOGIN", entityType: "User", entityId: result.user.id });
  } catch (error) {
    // The session hook in auth.ts refuses inactive accounts, and it only runs after the
    // password has been checked. So this message never reveals an account to someone
    // who does not know its password.
    if (error instanceof APIError && error.body?.code === "FAILED_TO_CREATE_SESSION" && existing?.accountStatus !== "ACTIVE") {
      await audit({
        actorId: existing?.id ?? null,
        action: "AUTH_LOGIN_FAILED",
        entityType: "User",
        entityId: existing?.id ?? null,
        outcome: "DENIED",
        details: { reason: "inactive" },
      });
      return { message: "This account is not active. Please contact the platform administrator.", values: { email } };
    }
    if (error instanceof APIError) {
      await audit({
        actorId: existing?.id ?? null,
        action: "AUTH_LOGIN_FAILED",
        entityType: "User",
        entityId: existing?.id ?? null,
        outcome: "FAILED",
      });
      // Same message whether the email or the password was wrong.
      const tooMany = error.status === "TOO_MANY_REQUESTS";
      return {
        message: tooMany
          ? "Too many attempts. Please wait a minute and try again."
          : "Incorrect email address or password.",
        values: { email },
      };
    }
    console.error("Login failed", error);
    return { message: "Login could not be completed. Please try again.", values: { email } };
  }

  redirect(safeRedirectPath(values.next));
}

export async function logoutAction(): Promise<void> {
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });
  await auth.api.signOut({ headers: requestHeaders });
  if (session) {
    await audit({ actorId: session.user.id, action: "AUTH_LOGOUT", entityType: "User", entityId: session.user.id });
  }
  redirect("/");
}
