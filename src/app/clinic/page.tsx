import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePlatformRole } from "@/server/auth";
import { listMyClinics } from "@/server/dal/clinics";
import { Building2, ChevronRight, LogOut } from "lucide-react";
import { EmptyState } from "@/components/ui";
import { Logo } from "@/components/public-header";
import { label } from "@/lib/format";
import { logoutAction } from "@/app/(auth)/actions";

export const metadata: Metadata = { title: "Choose clinic" };

/** Staff who work at more than one clinic choose which one to open. */
export default async function ChooseClinicPage() {
  const actor = await requirePlatformRole("CLINIC_STAFF");
  if (!actor) notFound();
  const clinics = await listMyClinics();

  return (
    <main className="mx-auto w-full max-w-xl flex-1 px-4 py-12">
      <div className="mb-6 flex items-center justify-between">
        <Logo />
        <form action={logoutAction}>
          <button className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-sm text-muted hover:bg-subtle hover:text-ink">
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </form>
      </div>
      <h1 className="font-display text-2xl font-semibold tracking-tight">Choose a clinic</h1>
      <p className="mb-6 mt-1 text-sm text-muted">You work at more than one clinic. Each clinic&apos;s records are kept separate.</p>
      {clinics.length === 0 ? (
        <EmptyState
          title="You are not assigned to an active clinic"
          description="Please contact your clinic administrator."
        />
      ) : (
        <ul className="space-y-3">
          {clinics.map((c) => (
            <li key={c.id}>
              <Link
                href={`/clinic/${c.id}`}
                className="flex items-center gap-4 rounded-xl border border-line bg-surface p-5 hover:border-brand-200 hover:bg-brand-50/50"
              >
                <span aria-hidden="true" className="grid size-10 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <Building2 className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-ink">{c.name}</span>
                  <span className="block text-sm text-muted">
                    {c.city} · {c.roles.map(label).join(", ")}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" className="size-4 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
