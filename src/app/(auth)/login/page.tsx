import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, reason } = await searchParams;
  const session = await getSession();
  if (session && reason !== "inactive") redirect("/dashboard");

  return (
    <>
      <h1 className="mb-1 font-display text-2xl font-semibold tracking-tight text-ink">Log in</h1>
      <p className="mb-6 text-sm text-muted">Pet owners and clinic staff sign in here.</p>
      <LoginForm
        next={typeof next === "string" ? next : undefined}
        notice={reason === "inactive" ? "Your account is not active." : undefined}
      />
    </>
  );
}
