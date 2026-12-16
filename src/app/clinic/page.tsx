import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePlatformRole } from "@/server/auth";
import { listMyClinics } from "@/server/dal/clinics";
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
          <button className="text-sm text-muted hover:text-ink">Log out</button>
        </form>
      </div>
      <h1 className="mb-4 text-xl font-semibold">Choose a clinic</h1>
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
                className="block rounded-xl border border-line bg-white p-5 hover:border-brand-200"
              >
                <p className="font-medium">{c.name}</p>
                <p className="text-sm text-muted">
                  {c.city} · {c.roles.map(label).join(", ")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
