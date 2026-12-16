/** Result returned by server actions to forms (used with React's useActionState). */
export interface ActionState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  /** Previously submitted values, so the form can be re-filled after an error. */
  values?: Record<string, string>;
}

export const initialActionState: ActionState = {};

/** Converts FormData into a plain object of strings (files are ignored). */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && !key.startsWith("$ACTION")) values[key] = value;
  }
  return values;
}

/** Only allow redirects to paths on this site (prevents open redirects). */
export function safeRedirectPath(value: string | null | undefined, fallback = "/dashboard"): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  return value;
}
