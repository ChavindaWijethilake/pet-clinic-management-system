import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/server/auth";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = { title: "Create an account" };

export default async function RegisterPage() {
  if (await getSession()) redirect("/dashboard");

  return (
    <>
      <h1 className="mb-1 font-display text-2xl font-semibold tracking-tight text-ink">Create a pet owner account</h1>
      <p className="mb-6 text-sm text-muted">
        One account lets you manage all your pets and book at any participating clinic.
      </p>
      <RegisterForm />
    </>
  );
}
