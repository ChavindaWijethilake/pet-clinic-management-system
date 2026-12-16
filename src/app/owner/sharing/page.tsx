import type { Metadata } from "next";
import { Building2, History, Share2, ShieldCheck } from "lucide-react";
import { listMyConsents } from "@/server/dal/consents";
import { listMyPets } from "@/server/dal/pets";
import { searchPublicClinics } from "@/server/dal/clinics";
import { Card, CardHeader, EmptyState, PageHeader, StatusBadge, Table, Td, Th } from "@/components/ui";
import { ConfirmButton } from "@/components/confirm-button";
import { formatDate, label } from "@/lib/format";
import { GrantConsentForm } from "./grant-form";
import { withdrawConsentAction } from "./actions";
import { tomorrowInSriLanka } from "@/lib/scheduling";

export const metadata: Metadata = { title: "Record sharing" };

export default async function SharingPage({ searchParams }: PageProps<"/owner/sharing">) {
  const { pet } = await searchParams;
  const [consents, pets, clinics] = await Promise.all([listMyConsents(), listMyPets(), searchPublicClinics({})]);
  const active = consents.filter((c) => c.status === "ACTIVE" && c.displayStatus === "ACTIVE");
  const past = consents.filter((c) => !active.includes(c));

  return (
    <>
      <PageHeader
        title="Record sharing"
        description="By default each clinic sees only the records it wrote. Share a pet's history with another clinic here, for example before visiting a new vet."
      />

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader title="Share a pet's records" icon={Share2} />
          {pets.length === 0 ? (
            <p className="text-sm text-muted">Add a pet first.</p>
          ) : (
            <GrantConsentForm
              pets={pets.map((p) => ({ id: p.id, name: p.name }))}
              clinics={clinics.map((c) => ({ id: c.id, name: c.name, city: c.city }))}
              defaultPetId={typeof pet === "string" ? pet : undefined}
              minExpiry={tomorrowInSriLanka()}
            />
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Shared now" icon={ShieldCheck} description="Clinics that can read records written elsewhere." />
          {active.length === 0 ? (
            <EmptyState compact icon={ShieldCheck} title="Nothing is shared" description="Only each clinic's own records are visible to it." />
          ) : (
            <ul className="space-y-3">
              {active.map((c) => (
                <li key={c.id} className="rounded-lg border border-line p-3 text-sm">
                  <p className="flex items-center gap-2 font-medium text-ink">
                    <Building2 aria-hidden="true" className="size-4 text-brand-600" />
                    {c.clinic.name}
                  </p>
                  <p className="mt-0.5 text-muted">
                    {c.pet.name} · {label(c.scope)}
                    {c.expiresAt ? ` · until ${formatDate(c.expiresAt)}` : " · until you withdraw it"}
                  </p>
                  <form action={withdrawConsentAction} className="mt-2">
                    <input type="hidden" name="consentId" value={c.id} />
                    <ConfirmButton
                      size="sm"
                      label={
                        <>
                          Withdraw<span className="sr-only"> sharing of {c.pet.name}&apos;s records with {c.clinic.name}</span>
                        </>
                      }
                      title={`Stop sharing ${c.pet.name}'s records with ${c.clinic.name}?`}
                      description={`Vets at ${c.clinic.name} will no longer see records written by other clinics. Records they wrote themselves stay with them. You can share again later.`}
                      confirmLabel="Withdraw sharing"
                      cancelLabel="Keep sharing"
                      pendingText="Withdrawing…"
                    />
                  </form>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <section aria-labelledby="sharing-history" className="mt-8">
        <h2 id="sharing-history" className="mb-3 flex items-center gap-2 text-[0.9375rem] font-semibold">
          <History aria-hidden="true" className="size-4 text-brand-600" />
          Sharing history
        </h2>
        {past.length === 0 ? (
          <EmptyState icon={History} title="No earlier sharing" description="Withdrawn and expired sharing will be listed here." />
        ) : (
          <Table caption="Withdrawn and expired record sharing">
            <thead>
              <tr>
                <Th>Clinic</Th>
                <Th>Pet</Th>
                <Th>What was shared</Th>
                <Th>Dates</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {past.map((c) => (
                <tr key={c.id}>
                  <Td className="font-medium">{c.clinic.name}</Td>
                  <Td>{c.pet.name}</Td>
                  <Td>{label(c.scope)}</Td>
                  <Td>
                    From {formatDate(c.grantedAt)}
                    {c.expiresAt && <span className="block text-xs text-muted">Until {formatDate(c.expiresAt)}</span>}
                    {c.withdrawnAt && <span className="block text-xs text-muted">Withdrawn {formatDate(c.withdrawnAt)}</span>}
                  </Td>
                  <Td>
                    <StatusBadge status={c.displayStatus} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>
    </>
  );
}
